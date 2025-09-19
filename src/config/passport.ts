import { logger } from '@/utils/logger';
import { Account, AccountType, PrismaClient } from '@prisma/client';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

const prisma = new PrismaClient();

export const configurePassport = () => {
  // Serialize user for session
  passport.serializeUser((user: Account, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const account = await prisma.account.findUnique({
        where: { id },
        include: {
          user: true,
          admin: true,
        },
      });

      if (!account) {
        return done(null, false);
      }

      done(null, account);
    } catch (error) {
      done(error, null);
    }
  });

  // Google OAuth Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: process.env.GOOGLE_CALLBACK_URL!,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          // Check if account already exists with this Google ID
          let account = await prisma.account.findFirst({
            where: { googleId: profile.id },
            include: {
              user: true,
              admin: true,
            },
          });

          if (account) {
            // Update last login and ensure email is verified
            account = await prisma.account.update({
              where: { id: account.id },
              data: {
                emailVerified: true,
                updatedAt: new Date(),
              },
              include: {
                user: true,
                admin: true,
              },
            });
            return done(null, account);
          }

          // Check if account exists with same email
          const existingAccount = await prisma.account.findUnique({
            where: { email: profile.emails![0].value },
            include: {
              user: true,
              admin: true,
            },
          });

          if (existingAccount) {
            // Link Google ID to existing account
            account = await prisma.account.update({
              where: { id: existingAccount.id },
              data: {
                googleId: profile.id,
                emailVerified: true,
                updatedAt: new Date(),
              },
              include: {
                user: true,
                admin: true,
              },
            });
            return done(null, account);
          }

          account = await prisma.account.create({
            data: {
              email: profile.emails![0].value,
              googleId: profile.id,
              accountType: AccountType.USER,
              emailVerified: true,
              user: {
                create: {
                  firstName: profile.name?.givenName || '',
                  lastName: profile.name?.familyName || '',
                  avatar: profile.photos?.[0]?.value,
                  creditBalance: 100, // Welcome bonus credits
                  totalCreditsEarned: 100,
                },
              },
            },
            include: {
              user: true,
              admin: true,
            },
          });

          // Create welcome credit transaction
          if (account.user) {
            await prisma.creditTransaction.create({
              data: {
                userId: account.user.id,
                type: 'BONUS',
                amount: 100,
                balanceAfter: 100,
                description: 'Welcome bonus credits',
              },
            });
          }

          return done(null, account);
        } catch (error) {
          logger.error('❌ Error authenticating with Google:', error);
          return done(error, false);
        }
      },
    ),
  );
};
