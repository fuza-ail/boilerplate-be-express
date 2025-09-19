/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import 'dotenv/config'; // Ensure dotenv is configured

import { seedAdmin } from './seeders/admin.seeder'; // Path to your admin seeder

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting database seeding...');

  try {
    await seedAdmin(prisma);

    console.log('✅ All seeding complete!');
  } catch (e) {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
