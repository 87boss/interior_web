
const fetch = require('node-fetch');
const baseUrl = 'http://localhost:3000';

async function main() {
    console.log('--- Starting Stock Defaults Check ---');

    // 1. Create Product NO Variations, NO Stock provided (Expect Default 1)
    // Note: Backend logic defaults to 1 if stock is undefined/empty.
    const p1Payload = {
        name: "Default Stock Test " + Date.now(),
        description: "Testing default stock 1",
        price: 100
        // stock omitted
    };

    console.log('1. Creating product (No Stock, No Variations)...');
    const res1 = await fetch(`${baseUrl}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p1Payload)
    });

    if (res1.ok) {
        const p1 = await res1.json();
        console.log(`   Result Stock: ${p1.stock}`);
        if (p1.stock === 1) console.log('   ✅ Default stock is 1.');
        else console.error(`   ❌ Default stock failed. Got ${p1.stock}`);
    } else {
        console.error('   ❌ Create failed:', await res1.text());
    }

    // 2. Create Product WITH Variations (Expect Sum)
    const p2Payload = {
        name: "Var Stock Test " + Date.now(),
        description: "Testing sum",
        price: 100,
        productOptions: JSON.stringify({
            options: [
                { name: "Var A", stock: 2 },
                { name: "Var B", stock: 3 }
            ]
        })
    };

    console.log('2. Creating product (Variations 2+3)...');
    const res2 = await fetch(`${baseUrl}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p2Payload)
    });

    if (res2.ok) {
        const p2 = await res2.json();
        console.log(`   Result Stock: ${p2.stock}`);
        if (p2.stock === 5) console.log('   ✅ Stock sum is corrent.');
        else console.error(`   ❌ Stock sum failed. Got ${p2.stock}`);
    } else {
        console.error('   ❌ Create failed:', await res2.text());
    }
}

main().catch(console.error);
