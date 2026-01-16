
const fetch = require('node-fetch');

async function main() {
    const baseUrl = 'http://localhost:3000';

    // 1. Get products
    console.log('Fetching products...');
    const prodsRes = await fetch(`${baseUrl}/api/products`);
    if (!prodsRes.ok) {
        console.error('Failed to fetch products', await prodsRes.text());
        return;
    }
    const products = await prodsRes.json();
    if (products.length === 0) {
        console.error('No products found');
        return;
    }

    const targetProduct = products[0];
    console.log('Target Product:', targetProduct.id, targetProduct.name, 'Stock:', targetProduct.stock);

    // 2. Create Order
    console.log('Creating order...');
    const orderPayload = {
        userId: 'test-user-id', // We might need a valid user ID if there are foreign key constraints
        totalAmount: targetProduct.price,
        items: [
            {
                productId: targetProduct.id,
                quantity: 1,
                price: targetProduct.price,
                variation: null
            }
        ]
    };

    // Check if we need a valid User ID.
    // The schema says `userId String`, and `Order` belongs to `User`.
    // So we definitely need a valid userId.
    // I need to find a valid user ID first.

    // Actually, I can query the DB directly using prisma in this script if I use ts-node,
    // but fetch is easier to run if I don't want to load next env.

    // Let's try to fetch users? No, GET /api/users might be protected.
    // I will try to use a random ID and see if it fails with FK constraint.
    // If so, I will need to find a real user.

    const res = await fetch(`${baseUrl}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
    });

    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Body:', text);
}

main();
