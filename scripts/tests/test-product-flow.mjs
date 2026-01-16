import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testProductFlow() {
  const HOST = 'http://localhost:3000';
  const IMAGE_PATH = path.join(__dirname, '../../images/unnamed.jpg'); // Adjust path to root images folder

  console.log('1. Testing Image Upload...');
  
  if (!fs.existsSync(IMAGE_PATH)) {
    console.error('❌ Image not found at:', IMAGE_PATH);
    process.exit(1);
  }

  const imageBuffer = fs.readFileSync(IMAGE_PATH);
  const formData = new FormData();
  // Create a Blob from buffer to simulate browser file
  const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
  formData.append('file', blob, 'test-product.jpg');

  let imageUrl = '';
  try {
    const uploadRes = await fetch(`${HOST}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!uploadRes.ok) {
      const text = await uploadRes.text();
      throw new Error(`Upload failed: ${uploadRes.status} ${text}`);
    }

    const uploadData = await uploadRes.json();
    imageUrl = uploadData.url;
    console.log('✅ Image uploaded successfully:', imageUrl);
  } catch (error) {
    console.error('❌ Upload failed:', error);
    process.exit(1);
  }

  console.log('\n2. Testing Product Creation...');
  try {
    const productData = {
      name: 'Automated Test Product',
      description: 'This is a product created by the test script.',
      price: 999,
      stock: 10,
      category: '書籍',
      imageUrl: imageUrl
    };

    const productRes = await fetch(`${HOST}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });

    if (!productRes.ok) {
      const text = await productRes.text();
      throw new Error(`Product creation failed: ${productRes.status} ${text}`);
    }

    const product = await productRes.json();
    console.log('✅ Product created successfully:', product);
    console.log(`\n🎉 Test Passed! Product ID: ${product.id}`);
  } catch (error) {
    console.error('❌ Product creation failed:', error);
    process.exit(1);
  }
}

testProductFlow();
