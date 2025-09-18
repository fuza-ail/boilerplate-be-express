import { User as PrismaUser } from '@prisma/client';

declare global {
  namespace Express {
    interface User extends PrismaUser {
      id: string;
    }
  }
}

import 'passport';

declare module 'passport' {
  interface AuthenticateOptions {
    action?: string;
  }
}
