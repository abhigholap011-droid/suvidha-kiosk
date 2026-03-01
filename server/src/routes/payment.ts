import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'suvidha_jwt_secret_2026_fallback';

// Helper: extract citizenId from JWT Bearer token
function getCitizenId(req: Request): string | null {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return null;
    try {
        const payload = jwt.verify(auth.slice(7), JWT_SECRET) as any;
        return payload.citizenId || null;
    } catch {
        return null;
    }
}

// Lazy-load Razorpay so server starts even without keys
function getRazorpay() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || keyId === 'rzp_test_replace_me' || !keySecret || keySecret === 'replace_me') {
        return null;
    }
    const Razorpay = require('razorpay');
    return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

// ─── CREATE ORDER ─────────────────────────────────────────────

router.post('/create-order', async (req: Request, res: Response) => {
    try {
        const citizenId = getCitizenId(req);
        if (!citizenId) return res.status(401).json({ success: false, error: 'Authentication required.' });

        const { amount, purpose, serviceType, metadata = {} } = req.body;

        if (!amount || amount <= 0 || amount > 100000) {
            return res.status(400).json({ success: false, error: 'Invalid payment amount.' });
        }

        const razorpay = getRazorpay();
        const receiptNumber = `RCPT-${Date.now()}`;

        let gatewayOrderId: string | undefined;
        let demoMode = false;

        if (razorpay) {
            // REAL Razorpay order
            const order = await razorpay.orders.create({
                amount: Math.round(amount * 100), // paise
                currency: 'INR',
                receipt: receiptNumber,
                notes: { citizenId, purpose, serviceType, ...metadata },
            });
            gatewayOrderId = order.id;
        } else {
            // DEMO MODE — fake order ID
            gatewayOrderId = `demo_order_${Date.now()}`;
            demoMode = true;
            console.log(`\n[DEMO PAYMENT] Order created: ${gatewayOrderId} — ₹${amount} for ${purpose}`);
        }

        // Save payment record
        const payment = await prisma.payment.create({
            data: {
                transactionId: gatewayOrderId!, // unique
                citizenId,
                amount,
                gst: 0,
                platformFee: 0,
                totalAmount: amount,
                currency: 'INR',
                paymentMode: 'UPI',
                paymentGateway: 'RAZORPAY',
                gatewayOrderId,
                status: 'INITIATED',
                receiptNumber,
                ...(metadata.billId ? { billId: metadata.billId } : {}),
            },
        });

        return res.json({
            success: true,
            orderId: gatewayOrderId,
            amount,
            currency: 'INR',
            razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
            paymentDbId: payment.id,
            receiptNumber,
            demoMode,
        });
    } catch (err: any) {
        console.error('[payments/create-order]', err);
        return res.status(500).json({ success: false, error: 'Failed to create payment order.' });
    }
});

// ─── VERIFY PAYMENT ───────────────────────────────────────────

router.post('/verify', async (req: Request, res: Response) => {
    try {
        const citizenId = getCitizenId(req);
        if (!citizenId) return res.status(401).json({ success: false, error: 'Authentication required.' });

        const { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentDbId } = req.body;

        // Demo mode — razorpayOrderId starts with 'demo_'
        const isDemoOrder = razorpayOrderId?.startsWith('demo_');

        if (!isDemoOrder) {
            // REAL signature verification
            const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
            const expectedSig = crypto
                .createHmac('sha256', keySecret)
                .update(`${razorpayOrderId}|${razorpayPaymentId}`)
                .digest('hex');

            if (expectedSig !== razorpaySignature) {
                await prisma.payment.update({
                    where: { id: paymentDbId },
                    data: { status: 'FAILED', failureReason: 'Signature verification failed' },
                });
                return res.status(400).json({ success: false, error: 'Payment signature mismatch. Possible fraud.' });
            }
        } else {
            console.log(`\n[DEMO PAYMENT] Verified: ${razorpayOrderId} — paymentId: ${razorpayPaymentId}\n`);
        }

        // Generate blockchain-style audit hash
        const blockchainHash = crypto
            .createHash('sha256')
            .update(JSON.stringify({ razorpayOrderId, razorpayPaymentId, timestamp: Date.now() }))
            .digest('hex');

        // Update payment record
        const payment = await prisma.payment.update({
            where: { id: paymentDbId },
            data: {
                status: 'SUCCESS',
                gatewayPaymentId: razorpayPaymentId || `demo_pay_${Date.now()}`,
                blockchainHash,
            },
        });

        // Mark bill as paid if linked
        if (payment.billId) {
            await prisma.bill.update({
                where: { id: payment.billId },
                data: { isPaid: true, paidAt: new Date(), paidAmount: payment.amount },
            });
        }

        return res.json({
            success: true,
            transactionId: razorpayPaymentId || `DEMO-${Date.now()}`,
            receiptNumber: payment.receiptNumber,
            blockchainHash,
            paidAt: new Date().toISOString(),
            amount: payment.amount,
            demoMode: isDemoOrder,
        });
    } catch (err: any) {
        console.error('[payments/verify]', err);
        return res.status(500).json({ success: false, error: 'Payment verification failed.' });
    }
});

// ─── RAZORPAY WEBHOOK ─────────────────────────────────────────

router.post('/webhook', async (req: Request, res: Response) => {
    try {
        const signature = req.headers['x-razorpay-signature'] as string;
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
        const body = JSON.stringify(req.body);

        const expectedSig = crypto
            .createHmac('sha256', webhookSecret)
            .update(body)
            .digest('hex');

        if (webhookSecret && expectedSig !== signature) {
            return res.status(400).json({ error: 'Invalid webhook signature' });
        }

        const event = req.body;
        console.log(`[Webhook] Received: ${event.event}`);

        if (event.event === 'payment.captured') {
            const p = event.payload.payment.entity;
            await prisma.payment.updateMany({
                where: { gatewayOrderId: p.order_id, status: 'INITIATED' },
                data: { status: 'SUCCESS', gatewayPaymentId: p.id },
            });
        } else if (event.event === 'payment.failed') {
            const p = event.payload.payment.entity;
            await prisma.payment.updateMany({
                where: { gatewayOrderId: p.order_id, status: 'INITIATED' },
                data: { status: 'FAILED', failureReason: p.error_description },
            });
        }

        return res.json({ received: true });
    } catch (err: any) {
        console.error('[payments/webhook]', err);
        return res.status(500).json({ error: 'Webhook handling failed' });
    }
});

// ─── PAYMENT HISTORY ──────────────────────────────────────────

router.get('/history', async (req: Request, res: Response) => {
    try {
        const citizenId = getCitizenId(req);
        if (!citizenId) return res.status(401).json({ success: false, error: 'Authentication required.' });

        const payments = await prisma.payment.findMany({
            where: { citizenId },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });

        return res.json({ success: true, payments });
    } catch (err: any) {
        return res.status(500).json({ success: false, error: 'Failed to fetch payment history.' });
    }
});

export default router;
