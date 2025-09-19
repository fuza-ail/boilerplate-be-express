/* eslint-disable no-console */
import { AccountType, AdminRole, PrismaClient } from '@prisma/client';
import { hashPassword } from '../../src/utils/bcrypt';

export async function seedAdmin(prisma: PrismaClient) {
  console.log('Seeding Admin user...');

  const email = process.env.SUPERADMIN_EMAIL as string;
  const password = process.env.SUPERADMIN_PASSWORD as string;

  if (!email || !password) {
    console.error(
      '❌ Missing SUPERADMIN_EMAIL or SUPERADMIN_PASSWORD environment variables for admin seeding',
    );
    return; // Exit function gracefully
  }

  const existingAdmin = await prisma.account.findUnique({
    where: { email },
  });

  if (!existingAdmin) {
    const hashedPassword = hashPassword(password);

    const account = await prisma.account.create({
      data: {
        email,
        password: hashedPassword,
        accountType: AccountType.ADMIN,
        isActive: true,
        emailVerified: true,
      },
    });

    await prisma.admin.create({
      data: {
        accountId: account.id,
        firstName: 'Muhammad',
        lastName: 'Fuzail',
        role: AdminRole.SUPER_ADMIN,
      },
    });
    console.log(`✅ Admin user created with email: ${email}`);
  } else {
    console.log(`ℹ️ Admin with email ${email} already exists.`);
  }
}
