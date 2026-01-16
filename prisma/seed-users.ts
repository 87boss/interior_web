import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const users = [
    {
      email: 'user1@example.com',
      name: 'Test User 1',
      password: hashedPassword,
      role: 'USER',
      isVip: false
    },
    {
      email: 'user2@example.com',
      name: 'Test User 2',
      password: hashedPassword,
      role: 'USER',
      isVip: false
    },
    {
      email: 'vip1@example.com',
      name: 'VIP User 1',
      password: hashedPassword,
      role: 'USER',
      isVip: true,
      vipExpiresAt: new Date(new Date().setFullYear(new Date().getFullYear() + 1)) // 1 year from now
    },
    {
      email: 'vip2@example.com',
      name: 'VIP User 2',
      password: hashedPassword,
      role: 'USER',
      isVip: true,
      vipExpiresAt: new Date(new Date().setMonth(new Date().getMonth() + 1)) // 1 month from now
    },
    {
      email: 'admin2@example.com',
      name: 'Admin User 2',
      password: hashedPassword,
      role: 'ADMIN',
      isVip: true
    }
  ];

  console.log('Start seeding users...');

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: u,
    });
    console.log(`Created/Found user: ${user.email} (Password: ${password})`);
  }

  console.log('Seeding users finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
