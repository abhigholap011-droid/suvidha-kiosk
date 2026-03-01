import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'suvidha_jwt_secret_2026_fallback';
const OTP_EXPIRY_MIN = parseInt(process.env.OTP_EXPIRY_MINUTES || '10');
const MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS || '3');
const RATE_LIMIT = parseInt(process.env.OTP_RATE_LIMIT_HOUR || '5');

// ─── HELPERS ──────────────────────────────────────────────────

const generateToken = (citizenId: string) =>
    jwt.sign({ citizenId, type: 'access' }, JWT_SECRET, { expiresIn: '12h' });

function maskMobile(mobile: string) {
    return `${mobile.slice(0, 2)}****${mobile.slice(-4)}`;
}

async function sendOTPViaTwilio(mobile: string, otp: string): Promise<boolean> {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;

    if (!sid || !token || !from) {
        // DEMO MODE — print to console instead of real SMS
        console.log('\n╔══════════════════════════════════════╗');
        console.log(`║  [DEMO OTP] +91${mobile} → ${otp}  ║`);
        console.log('╚══════════════════════════════════════╝\n');
        return true;
    }

    try {
        // Lazy-require Twilio only when keys are present (avoids errors otherwise)
        const twilio = require('twilio');
        const client = twilio(sid, token);
        const msg = await client.messages.create({
            body: `Your SUVIDHA verification code: ${otp}\nValid ${OTP_EXPIRY_MIN} min. Do not share. - SUVIDHA Civic Services`,
            from,
            to: `+91${mobile}`,
        });
        console.log(`[OTP] Real SMS sent to +91${mobile} — Twilio SID: ${msg.sid}`);
        return true;
    } catch (err: any) {
        console.error('[OTP] Twilio failed:', err.message);
        // Fallback to console in case Twilio call fails
        console.log(`[OTP FALLBACK] +91${mobile} → ${otp}`);
        return true;
    }
}

// ─── SEND OTP ─────────────────────────────────────────────────

router.post('/otp/send', async (req: Request, res: Response) => {
    try {
        const { mobile } = req.body;

        if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
            return res.status(400).json({ success: false, error: 'Enter a valid 10-digit Indian mobile number starting with 6-9.' });
        }

        // Rate limit: max RATE_LIMIT OTPs per hour per mobile
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const recentCount = await prisma.oTPRequest.count({
            where: { mobile, createdAt: { gte: oneHourAgo } },
        });

        if (recentCount >= RATE_LIMIT) {
            return res.status(429).json({ success: false, error: `Too many OTP requests. Please wait before trying again.` });
        }

        // Generate and hash OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MIN * 60 * 1000);

        await prisma.oTPRequest.create({
            data: {
                mobile,
                otp: hashedOtp,
                purpose: 'LOGIN',
                expiresAt,
            },
        });

        // Send OTP (real or demo)
        await sendOTPViaTwilio(mobile, otp);

        return res.json({
            success: true,
            maskedMobile: maskMobile(mobile),
            expiresInMinutes: OTP_EXPIRY_MIN,
            demoMode: !process.env.TWILIO_ACCOUNT_SID,
        });
    } catch (err: any) {
        console.error('[auth/otp/send]', err);
        return res.status(500).json({ success: false, error: 'Failed to send OTP. Please try again.' });
    }
});

// ─── VERIFY OTP ───────────────────────────────────────────────

router.post('/otp/verify', async (req: Request, res: Response) => {
    try {
        const { mobile, otp } = req.body;

        if (!mobile || !otp || otp.length !== 6) {
            return res.status(400).json({ success: false, error: 'Mobile number and 6-digit OTP are required.' });
        }

        // Find most recent unexpired OTP for this mobile
        const record = await prisma.oTPRequest.findFirst({
            where: {
                mobile,
                purpose: 'LOGIN',
                usedAt: null,
                expiresAt: { gte: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        });

        if (!record) {
            return res.status(400).json({ success: false, error: 'OTP expired or not found. Please request a new OTP.' });
        }

        if (record.attempts >= record.maxAttempts) {
            return res.status(400).json({ success: false, error: 'Too many invalid attempts. Please request a new OTP.' });
        }

        // Increment attempts
        await prisma.oTPRequest.update({
            where: { id: record.id },
            data: { attempts: { increment: 1 } },
        });

        // Verify OTP hash
        const isValid = await bcrypt.compare(otp, record.otp);
        if (!isValid) {
            const remaining = record.maxAttempts - record.attempts - 1;
            return res.status(400).json({
                success: false,
                error: remaining > 0
                    ? `Invalid OTP. ${remaining} attempt(s) remaining.`
                    : 'Invalid OTP. Please request a new one.',
            });
        }

        // Mark OTP as used
        await prisma.oTPRequest.update({
            where: { id: record.id },
            data: { usedAt: new Date() },
        });

        // Find or create citizen
        let citizen = await prisma.citizen.findFirst({ where: { mobile } });
        const isNewUser = !citizen;

        if (!citizen) {
            citizen = await prisma.citizen.create({
                data: {
                    mobile,
                    mobileVerified: true,
                    fullName: 'New Citizen', // updated on profile completion
                    lastLoginAt: new Date(),
                },
            });
        } else {
            citizen = await prisma.citizen.update({
                where: { id: citizen.id },
                data: { mobileVerified: true, lastLoginAt: new Date() },
            });
        }

        const accessToken = generateToken(citizen.id);

        return res.json({
            success: true,
            accessToken,
            citizen: {
                id: citizen.id,
                fullName: citizen.fullName,
                fullNameHindi: citizen.fullNameHindi,
                mobile: citizen.mobile,
                preferredLanguage: citizen.preferredLanguage,
                isProfileComplete: !isNewUser && citizen.fullName !== 'New Citizen',
                city: citizen.city,
                profilePhoto: citizen.profilePhoto,
            },
            isNewUser,
            message: isNewUser
                ? 'Welcome to SUVIDHA! Please complete your profile.'
                : `Welcome back, ${citizen.fullName}! 🙏`,
        });
    } catch (err: any) {
        console.error('[auth/otp/verify]', err);
        return res.status(500).json({ success: false, error: 'Verification failed. Please try again.' });
    }
});

// ─── AADHAAR OTP (same OTP flow — UIDAI integration ready) ────

router.post('/aadhaar/send-otp', async (req: Request, res: Response) => {
    try {
        const { aadhaarNumber } = req.body;

        if (!aadhaarNumber || !/^\d{12}$/.test(aadhaarNumber)) {
            return res.status(400).json({ success: false, error: 'Aadhaar number must be exactly 12 digits.' });
        }

        // For demo: ask for mobile, then send OTP to that mobile
        // In production: UIDAI OTP goes to Aadhaar-linked mobile
        const { mobile } = req.body;
        const targetMobile = mobile || '0000000000'; // fallback for demo

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MIN * 60 * 1000);

        // Store Aadhaar last-4 with the OTP request
        await prisma.oTPRequest.create({
            data: {
                mobile: targetMobile,
                otp: hashedOtp,
                purpose: 'AADHAAR_VERIFY',
                expiresAt,
            },
        });

        // Demo: print OTP with Aadhaar last-4
        console.log(`\n[DEMO AADHAAR OTP] Aadhaar ****${aadhaarNumber.slice(-4)} → ${otp}\n`);

        return res.json({
            success: true,
            maskedMobile: `****${aadhaarNumber.slice(-4)}-linked mobile`,
            expiresInMinutes: OTP_EXPIRY_MIN,
            demoMode: true,
            aadhaarLast4: aadhaarNumber.slice(-4),
        });
    } catch (err: any) {
        console.error('[auth/aadhaar/send-otp]', err);
        return res.status(500).json({ success: false, error: 'Failed to initiate Aadhaar OTP.' });
    }
});

router.post('/aadhaar/verify-otp', async (req: Request, res: Response) => {
    try {
        const { aadhaarNumber, otp, mobile } = req.body;

        if (!aadhaarNumber || !otp) {
            return res.status(400).json({ success: false, error: 'Aadhaar and OTP are required.' });
        }

        const targetMobile = mobile || '0000000000';

        // Find the OTP
        const record = await prisma.oTPRequest.findFirst({
            where: {
                mobile: targetMobile,
                purpose: 'AADHAAR_VERIFY',
                usedAt: null,
                expiresAt: { gte: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        });

        if (!record) {
            return res.status(400).json({ success: false, error: 'OTP expired. Please request a new one.' });
        }

        const isValid = await bcrypt.compare(otp, record.otp);
        if (!isValid) {
            return res.status(400).json({ success: false, error: 'Invalid OTP.' });
        }

        await prisma.oTPRequest.update({ where: { id: record.id }, data: { usedAt: new Date() } });

        // Hash Aadhaar for storage (NEVER store plain)
        const aadhaarHash = await bcrypt.hash(aadhaarNumber, 12);
        const aadhaarLast4 = aadhaarNumber.slice(-4);

        let citizen = await prisma.citizen.findFirst({ where: { aadhaarLast4 } });
        const isNewUser = !citizen;

        if (!citizen) {
            citizen = await prisma.citizen.create({
                data: {
                    aadhaarHash,
                    aadhaarLast4,
                    mobile: targetMobile !== '0000000000' ? targetMobile : `aadhaar-${aadhaarLast4}-${Date.now()}`,
                    fullName: 'Aadhaar User',
                    lastLoginAt: new Date(),
                },
            });
        } else {
            citizen = await prisma.citizen.update({
                where: { id: citizen.id },
                data: { lastLoginAt: new Date() },
            });
        }

        const accessToken = generateToken(citizen.id);
        return res.json({ success: true, accessToken, citizen, isNewUser });
    } catch (err: any) {
        console.error('[auth/aadhaar/verify-otp]', err);
        return res.status(500).json({ success: false, error: 'Aadhaar verification failed.' });
    }
});

// ─── PAN CARD LOGIN ───────────────────────────────────────────

router.post('/pan/verify', async (req: Request, res: Response) => {
    try {
        const { panNumber, dateOfBirth } = req.body;

        if (!panNumber || !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(panNumber)) {
            return res.status(400).json({ success: false, error: 'Invalid PAN format. Example: ABCDE1234F' });
        }
        if (!dateOfBirth) {
            return res.status(400).json({ success: false, error: 'Date of birth is required.' });
        }

        const panUpper = panNumber.toUpperCase();

        // In production: call PAN verification API (Sandbox.co.in / Surepass.io)
        // For demo: accept any valid-format PAN
        let citizen = await prisma.citizen.findFirst({ where: { panNumber: panUpper } });
        const isNewUser = !citizen;

        if (!citizen) {
            citizen = await prisma.citizen.create({
                data: {
                    panNumber: panUpper,
                    panVerified: true,
                    mobile: `pan-${panUpper}-${Date.now()}`, // placeholder mobile
                    fullName: `PAN User (${panUpper})`,
                    dateOfBirth: new Date(dateOfBirth),
                    lastLoginAt: new Date(),
                },
            });
        } else {
            citizen = await prisma.citizen.update({
                where: { id: citizen.id },
                data: { panVerified: true, lastLoginAt: new Date() },
            });
        }

        const accessToken = generateToken(citizen.id);
        return res.json({ success: true, accessToken, citizen, isNewUser });
    } catch (err: any) {
        console.error('[auth/pan/verify]', err);
        return res.status(500).json({ success: false, error: 'PAN verification failed.' });
    }
});

// ─── GET PROFILE ──────────────────────────────────────────────

router.get('/profile', async (req: Request, res: Response) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, error: 'Authentication required.' });
        }

        const token = authHeader.slice(7);
        let payload: any;
        try {
            payload = jwt.verify(token, JWT_SECRET);
        } catch {
            return res.status(401).json({ success: false, error: 'Invalid or expired token.' });
        }

        const citizen = await prisma.citizen.findUnique({ where: { id: payload.citizenId } });
        if (!citizen) return res.status(404).json({ success: false, error: 'Citizen not found.' });

        const { aadhaarHash, ...safeCitizen } = citizen as any;
        return res.json({ success: true, citizen: safeCitizen });
    } catch (err: any) {
        return res.status(500).json({ success: false, error: 'Failed to fetch profile.' });
    }
});

// ─── COMPLETE PROFILE ─────────────────────────────────────────

router.post('/profile/complete', async (req: Request, res: Response) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, error: 'Authentication required.' });
        }
        const token = authHeader.slice(7);
        let payload: any;
        try { payload = jwt.verify(token, JWT_SECRET); }
        catch { return res.status(401).json({ success: false, error: 'Invalid token.' }); }

        const { fullName, fullNameHindi, dateOfBirth, gender, addressLine1, addressLine2, ward, city, state, pincode } = req.body;

        const citizen = await prisma.citizen.update({
            where: { id: payload.citizenId },
            data: {
                fullName: fullName || undefined,
                fullNameHindi: fullNameHindi || undefined,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
                gender: gender || undefined,
                addressLine1: addressLine1 || undefined,
                addressLine2: addressLine2 || undefined,
                ward: ward || undefined,
                city: city || undefined,
                state: state || undefined,
                pincode: pincode || undefined,
            },
        });

        const { aadhaarHash, ...safeCitizen } = citizen as any;
        return res.json({ success: true, citizen: safeCitizen });
    } catch (err: any) {
        console.error('[auth/profile/complete]', err);
        return res.status(500).json({ success: false, error: 'Failed to save profile.' });
    }
});

export default router;
