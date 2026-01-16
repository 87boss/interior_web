const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('Starting migration: PENDING_ORDER -> PROCESSING');

    try {
        const result = await prisma.sourcingItem.updateMany({
            where: {
                status: 'PENDING_ORDER',
            },
            data: {
                status: 'PROCESSING',
            },
        });

        console.log(`Migration complete. Updated ${result.count} items.`);
    } catch (e) {
        console.error('Migration failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
