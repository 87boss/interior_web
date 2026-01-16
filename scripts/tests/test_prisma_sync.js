
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const shopeeProduct = await prisma.shopeeProduct.create({
            data: {
                productId: "test-product-id-" + Date.now(),
                ps_product_name: "Test Product",
                ps_product_description: "Description",
                ps_category: "Category",
                ps_price: 100,
                ps_stock: 10,

                // Defaults
                ps_weight: 0.5,
                ps_condition: '全新',

                // Logistics Defaults
                channel_id_30001: '開啟',
                channel_id_30005: '開啟',
                channel_id_30006: '開啟',
                channel_id_30015: '開啟',

                status: 'DRAFT',
            },
        });
        console.log("Success:", shopeeProduct);
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
