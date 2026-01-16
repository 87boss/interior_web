
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log("Attempting create with CORRECT defaults (No ps_condition)...");
        const shopeeProduct = await prisma.shopeeProduct.create({
            data: {
                ps_product_name: "Test Final Fix",
                ps_price: 100,
                // Defaults
                ps_weight: 0.5,
                // ps_condition REMOVED

                // Logistics Defaults
                channel_id_30001: '開啟',
                channel_id_30005: '開啟',
                channel_id_30006: '開啟',
                channel_id_30015: '開啟',
            },
        });
        console.log("Success CORRECT");
    } catch (e) {
        console.error("Error CORRECT:", e.message);
    }
}

main();
