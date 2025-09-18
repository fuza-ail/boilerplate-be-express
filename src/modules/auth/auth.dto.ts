// src/modules/auth/auth.dto.ts
import { z } from 'zod';

export const RequestMagicLinkDTO = z.object({
  email: z.email({ message: 'Invalid email address' }),
});

export type RequestMagicLinkSchema = z.infer<typeof RequestMagicLinkDTO>;
