import { z } from 'zod';

export const MagicLinkRequestSchema = z.object({
  email: z.email('Invalid email address').min(1, 'Email is required').max(255, 'Email too long'),
});

export const MagicLinkVerifySchema = z.object({
  token: z.string().min(1, 'Token is required').max(255, 'Invalid token format'),
});

export type MagicLinkRequestDto = z.infer<typeof MagicLinkRequestSchema>;
export type MagicLinkVerifyDto = z.infer<typeof MagicLinkVerifySchema>;
