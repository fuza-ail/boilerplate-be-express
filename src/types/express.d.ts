import { Account, Admin, User as PrismaUser } from '@prisma/client';

declare global {
  namespace Express {
    interface User extends Account {
      user?: PrismaUser | null;
      admin?: Admin | null;
    }
  }
}

import 'passport';

declare module 'passport' {
  interface AuthenticateOptions {
    action?: string;
  }
}
