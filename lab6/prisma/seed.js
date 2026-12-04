const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() { console.log('Seed: no default data.'); }
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
