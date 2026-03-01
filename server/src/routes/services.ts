import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Get Bills for Consumer Number
router.get('/bills/:consumerNo', async (req, res) => {
    try {
        const { consumerNo } = req.params;
        const bills = await prisma.bill.findMany({
            where: { consumerNumber: consumerNo },
            orderBy: { dueDate: 'asc' },
        });
        if (!bills.length) {
            return res.status(404).json({ success: false, error: 'No bills found for this consumer number' });
        }
        res.json({ success: true, bills });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Failed to fetch bills' });
    }
});

// Submit Application
router.post('/applications', async (req, res) => {
    try {
        const { citizenId, serviceType, subServiceType, formData } = req.body;
        const application = await prisma.application.create({
            data: {
                applicationNumber: `APP-${Date.now()}`,
                citizenId,
                serviceType,
                subServiceType: subServiceType || 'GENERAL',
                status: 'SUBMITTED',
                formData: formData || {},
            },
        });
        res.json({ success: true, application });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Failed to submit application' });
    }
});

export default router;
