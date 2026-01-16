
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log("Attempting create without logistics...");
        await prisma.shopeeProduct.create({
            data: {
                // Basic required or optional fields
                ps_product_name: "Test",
                price: 100, // Wait, schema says ps_priceInt?
            },
        });
    } catch (e) { console.log("Fail 1"); }

    try {
        console.log("Attempting create with correct schema fields...");
        const shopeeProduct = await prisma.shopeeProduct.create({
            data: {
                ps_product_name: "Test Product",
                ps_price: 100,
                ps_stock: 10,
                // Logistics Defaults - Testing if these are the cause
                channel_id_30001: '開啟',
            },
        });
        console.log("Success with channel_id_30001");
    } catch (e) {
        console.error("Error with channel_id_30001:", e.message);
    }
}

main();
