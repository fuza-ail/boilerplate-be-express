import { addEmailJob } from '@/jobs/emailJob';
import { User } from '@prisma/client';
import passport from 'passport';
import MagicLinkStrategy from 'passport-magic-link';
import { prisma } from './db';

// ------------------------
// Type-safe serialize/deserialize
// ------------------------
passport.serializeUser((user: User, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user ?? null);
  } catch (err) {
    done(err, null);
  }
});

// ------------------------
// Magic Link strategy
// ------------------------
interface MagicLinkUser {
  email: string;
}

passport.use(
  new MagicLinkStrategy(
    {
      secret: process.env.MAGIC_LINK_SECRET!,
      userFields: ['email'],
      tokenField: 'token',
      callbackUrl: process.env.MAGIC_LINK_CALLBACK_URL!,
      sendMagicLink: async ({
        identifier,
        token,
        callbackUrl,
      }: {
        identifier: string;
        token: string;
        callbackUrl: string;
      }) => {
        const link = `${callbackUrl}?token=${token}&email=${encodeURIComponent(identifier)}`;
        const html = `<p>Click <a href="${link}">here</a> to login</p>`;
        await addEmailJob(identifier, 'Your Magic Link', html);
      },
    },
    async (user: MagicLinkUser, done: (err: unknown, user?: User | null) => void) => {
      try {
        let account = await prisma.account.findUnique({ where: { email: user.email } });
        if (!account) {
          account = await prisma.account.create({
            data: { email: user.email, accountType: 'USER' },
          });
        }

        let dbUser = await prisma.user.findUnique({ where: { accountId: account.id } });
        if (!dbUser) {
          dbUser = await prisma.user.create({
            data: { accountId: account.id, firstName: '', lastName: '' },
          });
        }

        done(null, dbUser);
      } catch (err) {
        done(err);
      }
    },
  ),
);
