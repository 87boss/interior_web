
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUser() {
    const email = '87boss.gpt@gmail.com';
    const user = await prisma.user.findUnique({
        where: { email },
        include: { accounts: true }
    });
    console.log('User:', JSON.stringify(user, null, 2));
}

checkUser()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
