
const fetch = require('node-fetch');
const baseUrl = 'http://localhost:3000';

async function main() {
    console.log('--- Starting Sourcing Stock Defaults Check ---');

    // 1. Create NO Variations, NO Quantity provided (Expect Default 1)
    const s1Payload = {
        name: "Sourcing Default Test " + Date.now(),
        price: 50,
        vendorName: "Test Vendor"
    };

    console.log('1. Creating sourcing item (No Quantity, No Variations)...');
    const res1 = await fetch(`${baseUrl}/api/sourcing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s1Payload)
    });

    let s1Id;
    if (res1.ok) {
        const s1 = await res1.json();
        s1Id = s1.id;
        console.log(`   Result Quantity: ${s1.quantity}`);
        if (s1.quantity === 1) console.log('   ✅ Default quantity is 1.');
        else console.error(`   ❌ Default quantity failed. Got ${s1.quantity}`);
    } else {
        console.error('   ❌ Create failed:', await res1.text());
    }

    // 2. Create WITH Variations (Expect Sum)
    const s2Payload = {
        name: "Sourcing Sum Test " + Date.now(),
        price: 50,
        productOptions: JSON.stringify({
            options: [
                { name: "Var A", stock: 3 },
                { name: "Var B", stock: 4 }
            ]
        })
    };

    console.log('2. Creating sourcing item (Variations 3+4)...');
    const res2 = await fetch(`${baseUrl}/api/sourcing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s2Payload)
    });

    if (res2.ok) {
        const s2 = await res2.json();
        console.log(`   Result Quantity: ${s2.quantity}`);
        if (s2.quantity === 7) console.log('   ✅ Quantity sum is correct (7).');
        else console.error(`   ❌ Quantity sum failed. Got ${s2.quantity}`);
    } else {
        console.error('   ❌ Create failed:', await res2.text());
    }
}

main().catch(console.error);
