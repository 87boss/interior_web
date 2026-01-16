const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Testing Create...');
        const banner = await prisma.banner.create({
            data: {
                title: 'Test Banner',
                subtitle: 'Test Subtitle',
                imageUrl: 'http://example.com/test.jpg',
                position: 'CAROUSEL',
                order: 999,
                isActive: true
            }
        });
        console.log('Create success:', banner);

        console.log('Testing Delete...');
        await prisma.banner.delete({
            where: { id: banner.id }
        });
        console.log('Delete success');
    } catch (e) {
        console.error('Prisma Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
