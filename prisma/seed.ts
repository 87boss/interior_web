
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Seed Categories
  const categories = [
    { name: 'Living Room', imageUrl: 'https://images.unsplash.com/photo-1583847661884-db8e51a815b4?auto=format&fit=crop&q=80&w=100' },
    { name: 'Bedroom', imageUrl: 'https://images.unsplash.com/photo-1616594039964-40891a909d99?auto=format&fit=crop&q=80&w=100' },
    { name: 'Kitchen', imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=100' },
    { name: 'Lighting', imageUrl: 'https://images.unsplash.com/photo-1513506003011-3b03c80165bd?auto=format&fit=crop&q=80&w=100' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log('✅ Categories seeded');

  // 2. Seed Banners
  const banners = [
    { title: 'Modern Living', imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1200', position: 'CAROUSEL', order: 1 },
    { title: 'Cozy Bedroom', imageUrl: 'https://images.unsplash.com/photo-1616594039964-40891a909d99?auto=format&fit=crop&q=80&w=1200', position: 'CAROUSEL', order: 2 },
    { title: 'Side Top', imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600', position: 'SIDE_TOP', order: 3 },
    { title: 'Side Bottom', imageUrl: 'https://images.unsplash.com/photo-1583847661884-db8e51a815b4?auto=format&fit=crop&q=80&w=600', position: 'SIDE_BOTTOM', order: 4 },
  ];

  for (const b of banners) {
    // Ideally we'd upsert by a unique field, but Banner has none except ID.
    // For seeding, we'll check if any exist to avoid duplicates or just create.
    const exists = await prisma.banner.findFirst({ where: { title: b.title } });
    if (!exists) {
      await prisma.banner.create({ data: b });
    }
  }
  console.log('✅ Banners seeded');

  // 3. Seed Products
  const products = Array.from({ length: 12 }).map((_, i) => ({
    name: `Luxury Interior Item ${i + 1}`,
    description: 'Elegant design for modern living spaces.',
    price: 1200 + i * 100,
    stock: 10,
    imageUrl: `https://images.unsplash.com/photo-${['1586023492125-27b2c045efd7', '1556228453-efd6c1ff04f6', '1524758631624-e2822e304c36'][i % 3]}?auto=format&fit=crop&q=80&w=600`,
    category: ['Living Room', 'Bedroom', 'Kitchen', 'Lighting'][i % 4],
  }));

  for (const p of products) {
    const exists = await prisma.product.findFirst({ where: { name: p.name } });
    if (!exists) {
      await prisma.product.create({ data: p });
    }
  }
  console.log('✅ Products seeded');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
