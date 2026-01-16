const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        // Find bad records
        const badBanners = await prisma.banner.findMany({
            where: {
                OR: [
                    { id: '' },
                    { id: 'undefined' },
                    { id: 'null' }
                ]
            }
        });

        console.log('Found bad banners:', badBanners.length);
        console.log(badBanners);

        if (badBanners.length > 0) {
            console.log('Deleting bad banners...');
            await prisma.banner.deleteMany({
                where: {
                    OR: [
                        { id: '' },
                        { id: 'undefined' },
                        { id: 'null' }
                    ]
                }
            });
            console.log('Deleted.');
        } else {
            console.log('No bad banners found with empty/null ID.');

            // List all just in case
            const all = await prisma.banner.findMany();
            console.log('All IDs:', all.map(b => b.id));
        }

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
