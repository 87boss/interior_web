
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyUser() {
    const email = '87boss.gpt@gmail.com';
    await prisma.user.update({
        where: { email },
        data: { emailVerified: new Date() }
    });
    console.log('User email verified successfully.');
}

verifyUser()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
