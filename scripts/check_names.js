
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkNames() {
    const users = await prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: { email: true, name: true, role: true, createdAt: true }
    });
    console.log('--- RECENT USERS ---');
    users.forEach(u => console.log(`${u.email} | ${u.name} | ${u.role} | ${u.createdAt}`));
    console.log('--------------------');
}

checkNames()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
