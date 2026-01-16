const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const banners = await prisma.banner.findMany({
            orderBy: { order: 'asc' }
        });
        console.log('Current Banners:', JSON.stringify(banners, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
