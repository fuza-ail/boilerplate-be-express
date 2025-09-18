// src/modules/auth/auth.dto.ts
import { z } from 'zod';

export const RequestMagicLinkDTO = z.object({
  email: z.email({ message: 'Invalid email address' }),
});

export type RequestMagicLinkSchema = z.infer<typeof RequestMagicLinkDTO>;

export const VerifyMagicLinkDTO = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  token: z.string().min(1, { message: 'Token is required' }),
});

export type VerifyMagicLinkSchema = z.infer<typeof VerifyMagicLinkDTO>;
