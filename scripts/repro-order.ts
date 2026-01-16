
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const baseUrl = 'http://localhost:3000';

    // 1. Get a valid user
    const user = await prisma.user.findFirst();
    if (!user) {
        console.error('No users found in DB');
        return;
    }
    console.log('Using user:', user.email, user.id);

    // 2. Get a valid product
    const product = await prisma.product.findFirst({
        where: { stock: { gt: 0 }, isDeleted: false }
    });

    if (!product) {
        console.error('No products with stock > 0 found');
        return;
    }
    console.log('Using product:', product.name, product.id, 'Stock:', product.stock);

    // 3. Create payload
    const payload = {
        userId: user.id,
        totalAmount: product.price,
        items: [
            {
                productId: product.id,
                quantity: 1,
                price: product.price,
                variation: null // Assuming no variation for simplicity first
            }
        ]
    };

    // 4. Call API
    console.log('Sending POST /api/orders...');
    try {
        const res = await fetch(`${baseUrl}/api/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const text = await res.text();
        console.log(`Response Status: ${res.status}`);
        console.log(`Response Body: ${text}`);
    } catch (e) {
        console.error('Fetch failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
