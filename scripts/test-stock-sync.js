
const { PrismaClient } = require('@prisma/client');
const fetch = require('node-fetch');

const prisma = new PrismaClient();
const baseUrl = 'http://localhost:3000';

async function main() {
    console.log('--- Starting Stock Sync Check ---');

    // 1. Create Product with Variations
    const newProductPayload = {
        name: "Sync Test Product " + Date.now(),
        description: "Testing stock sync",
        price: 100,
        stock: 0, // Intentional mismatch, should become 15
        productOptions: JSON.stringify({
            options: [
                { name: "Var A", stock: 10 },
                { name: "Var B", stock: 5 }
            ]
        })
    };

    console.log('1. Creating product (Input Stock: 0, Variations: 10+5)...');
    const createRes = await fetch(`${baseUrl}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductPayload)
    });

    if (!createRes.ok) {
        console.error('Create failed:', await createRes.text());
        return;
    }

    const createdProduct = await createRes.json();
    console.log(`   Created Product ID: ${createdProduct.id}`);
    console.log(`   Result Stock: ${createdProduct.stock}`);

    if (createdProduct.stock === 15) {
        console.log('   ✅ Stock synchronized correctly on create.');
    } else {
        console.error(`   ❌ Stock mismatch! Expected 15, got ${createdProduct.stock}`);
    }

    // 2. Update Product Variations
    const updatePayload = {
        ...createdProduct,
        productOptions: JSON.stringify({
            options: [
                { name: "Var A", stock: 20 }, // Increased by 10
                { name: "Var B", stock: 5 }
            ]
        })
    };

    console.log('2. Updating product (Variations: 20+5)...');
    const updateRes = await fetch(`${baseUrl}/api/products/${createdProduct.id}`, {
        method: 'PUT', // Route uses PUT
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload)
    });

    if (!updateRes.ok) {
        console.error('Update failed:', await updateRes.text());
        return;
    }

    const updatedProduct = await updateRes.json();
    console.log(`   Updated Stock: ${updatedProduct.stock}`);

    if (updatedProduct.stock === 25) {
        console.log('   ✅ Stock synchronized correctly on update.');
    } else {
        console.error(`   ❌ Stock mismatch! Expected 25, got ${updatedProduct.stock}`);
    }

    // Cleanup
    console.log('Cleaning up...');
    await prisma.product.delete({ where: { id: createdProduct.id } });
    console.log('Test product deleted.');
}

main()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
