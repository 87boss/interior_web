const fs = require('fs');

async function test() {
    // Use a small red square info as base64 to simulate an image
    const buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

    const formData = new FormData();
    const blob = new Blob([buffer], { type: 'image/png' });
    formData.append('screenshot', blob, 'test.png');

    try {
        const res = await fetch('http://localhost:3000/api/analyze-screenshot', {
            method: 'POST',
            body: formData
        });

        console.log('Status:', res.status);
        const result = await res.json();
        console.log('Result:', JSON.stringify(result, null, 2));

    } catch (e) {
        console.error('Fetch error:', e);
    }
}

test();
