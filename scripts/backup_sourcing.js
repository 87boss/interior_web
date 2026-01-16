
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function backup() {
    try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupDir = path.join(__dirname, '../backups');

        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir);
        }

        console.log('Backing up SourcingItem...');
        const sourcingItems = await prisma.sourcingItem.findMany();

        console.log('Backing up ShopeeProduct...');
        const shopeeProducts = await prisma.shopeeProduct.findMany();

        const backupData = {
            timestamp,
            sourcingItems,
            shopeeProducts
        };

        const fileName = `sourcing_backup_${timestamp}.json`;
        const filePath = path.join(backupDir, fileName);

        fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2));

        console.log(`Backup created successfully at: ${filePath}`);
        console.log(`Items: ${sourcingItems.length}, ShopeeProducts: ${shopeeProducts.length}`);

    } catch (error) {
        console.error('Backup failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

backup();
