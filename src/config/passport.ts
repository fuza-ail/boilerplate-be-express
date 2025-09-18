import { RequestMagicLinkSchema } from '@/modules/auth/auth.dto';
import { AuthService } from '@/modules/auth/auth.service';
import { Account } from '@prisma/client';
import PassportMagicLink from 'passport-magic-link';

const MagicLinkStrategy = PassportMagicLink.Strategy;

export const magicLinkStrategy = new MagicLinkStrategy(
  // 1. options: The configuration object
  {
    secret: process.env.MAGIC_LINK_SECRET!,
    userFields: ['email'],
    tokenField: 'token',
    ttl: 1000 * 60 * 60 * 24, // 1 day
  },
  async (user: Account, token: string) => {
    const callbackUrl = process.env.MAGIC_LINK_CALLBACK_URL!;
    await AuthService.sendMagicLink(user.email, token, callbackUrl);
  },
  async (user: RequestMagicLinkSchema) => {
    const userData = await AuthService.findOrCreateUser(user.email);
    return userData;
  },
);
