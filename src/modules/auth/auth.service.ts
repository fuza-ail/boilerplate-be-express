import { prisma } from '@/config/db';
import { sendEmail } from '@/services/resend.service';
import { Account } from '@prisma/client';

export class AuthService {
  static async findOrCreateUser(email: string): Promise<Account> {
    // Account
    let account = await prisma.account.findUnique({ where: { email } });
    if (!account) {
      account = await prisma.account.create({
        data: { email, accountType: 'USER' },
      });
    }

    // User profile
    let user = await prisma.user.findUnique({ where: { accountId: account.id } });
    if (!user) {
      user = await prisma.user.create({
        data: { accountId: account.id, firstName: '', lastName: '' },
      });
    }

    return account;
  }

  static async sendMagicLink(email: string, token: string, callbackUrl: string) {
    const link = `${callbackUrl}?token=${token}&email=${encodeURIComponent(email)}`;
    const html = `<p>Click <a href="${link}">here</a> to login</p>`;
    await sendEmail({ to: email, subject: 'Email Verification', html });
  }
}
