const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const categories = await prisma.category.findMany();
        for (const cat of categories) {
            // Check for obviously bad URLs (newlines, overly long garbage)
            if (cat.imageUrl && (cat.imageUrl.includes('\n') || cat.imageUrl.length > 500)) {
                console.log(`Deleting corrupt category: ${cat.name} (${cat.id})`);
                await prisma.category.delete({
                    where: { id: cat.id }
                });
            }
        }
        console.log('Cleanup complete');
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
