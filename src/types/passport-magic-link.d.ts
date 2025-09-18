/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'passport-magic-link' {
  import { Request } from 'express';
  import { Strategy as PassportStrategy } from 'passport';

  interface MagicLinkStrategyOptions {
    secret: string;
    userFields?: string[];
    tokenField?: string;
    callbackUrl?: string; // Add callbackUrl property
    sendMagicLink?: (
      payload: { identifier: string; token: string; callbackUrl: string },
      done: (err: any) => void,
    ) => void;
    verify?: (
      req: Request,
      token: string,
      done: (err: any, user?: any, info?: any) => void,
    ) => void;
  }

  class Strategy extends PassportStrategy {
    static Strategy: any;
    constructor(options: MagicLinkStrategyOptions, verify: any);
  }

  export = Strategy;
}
