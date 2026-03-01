import { PrismaClient, ServiceType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting seed...');

    // Create Kiosk
    const kiosk = await prisma.kiosk.upsert({
        where: { kioskCode: 'MUM-ANDHERI-01' },
        update: {},
        create: {
            kioskCode: 'MUM-ANDHERI-01',
            displayName: 'Andheri West Municipal Kiosk',
            location: 'Andheri West Station',
            ward: 'K-West',
            city: 'Mumbai',
            state: 'Maharashtra',
            isOnline: true,
            printerStatus: 'ONLINE',
            scannerStatus: 'ONLINE',
            cameraStatus: 'ONLINE'
        }
    });

    // Create Citizens
    const citizen1 = await prisma.citizen.upsert({
        where: { aadhaarHash: 'mock-aadhaar-hash-1' },
        update: {},
        create: {
            aadhaarHash: 'mock-aadhaar-hash-1',
            fullName: 'Ramesh Kumar',
            fullNameHindi: 'रमेश कुमार',
            mobile: '9876543210',
            isVerified: true,
            preferredLanguage: 'HINDI',
        }
    });

    // Create active bill
    await prisma.bill.upsert({
        where: { billNumber: 'ELEC-2026-10293' },
        update: {},
        create: {
            billNumber: 'ELEC-2026-10293',
            citizenId: citizen1.id,
            serviceType: ServiceType.ELECTRICITY,
            consumerNumber: '1029384756',
            consumerName: 'Ramesh Kumar',
            billingPeriod: 'FEB 2026',
            billDate: new Date(),
            dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
            totalAmount: 2450.50,
            isPaid: false,
        }
    });

    console.log('Seed completed successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
