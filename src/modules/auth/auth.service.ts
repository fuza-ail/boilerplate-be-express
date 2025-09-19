import { prisma } from '@/config/db';
import { AccountType } from '@prisma/client';
import crypto from 'crypto';

export class AuthService {
  static async generateMagicLink(email: string) {
    // Check if account exists
    let account = await prisma.account.findUnique({
      where: { email },
      include: {
        user: true,
      },
    });

    // If account doesn't exist, create a new one (passwordless registration)
    if (!account) {
      account = await prisma.account.create({
        data: {
          email,
          accountType: AccountType.USER,
          emailVerified: false, // Will be verified when they click magic link
          user: {
            create: {
              firstName: '', // Will be updated later
              lastName: '',
            },
          },
        },
        include: {
          user: true,
        },
      });

      // Create welcome credit transaction
      // if (account.user) {
      //   await prisma.creditTransaction.create({
      //     data: {
      //       userId: account.user.id,
      //       type: 'BONUS',
      //       amount: 100,
      //       balanceAfter: 100,
      //       description: 'Welcome bonus credits',
      //     },
      //   });
      // }
    }

    // Generate magic link token
    const magicToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 60 minutes

    // Update account with magic link token
    await prisma.account.update({
      where: { id: account.id },
      data: {
        magicLinkToken: magicToken,
        magicLinkExpires: expiresAt,
      },
    });

    return {
      magicToken,
      email: account.email,
      isNewUser: !account.emailVerified,
    };
  }

  // Verify magic link token
  static async verifyMagicLink(token: string) {
    const account = await prisma.account.findFirst({
      where: {
        magicLinkToken: token,
        magicLinkExpires: {
          gt: new Date(),
        },
      },
      include: {
        user: true,
        admin: true,
      },
    });

    if (!account) {
      throw new Error('Invalid or expired magic link');
    }

    // Clear magic link token and verify email
    const updatedAccount = await prisma.account.update({
      where: { id: account.id },
      data: {
        magicLinkToken: null,
        magicLinkExpires: null,
        emailVerified: true,
        isActive: true,
      },
      include: {
        user: true,
        admin: true,
      },
    });

    return updatedAccount;
  }

  // Update user profile (for completing registration after magic link)
  static async updateUserProfile(
    accountId: string,
    updates: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
      timezone?: string;
    },
  ) {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      include: { user: true },
    });

    if (!account || !account.user) {
      throw new Error('User account not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id: account.user.id },
      data: updates,
    });

    return updatedUser;
  }

  static async logLoginAttempt(
    email: string,
    successful: boolean,
    ipAddress: string,
    accountId?: string,
    userAgent?: string,
  ) {
    await prisma.loginAttempt.create({
      data: {
        email,
        successful,
        ipAddress,
        userAgent,
        accountId,
      },
    });
  }
}
