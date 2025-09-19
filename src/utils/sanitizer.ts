// src/utils/sanitizers.ts
import { Account } from '@prisma/client';

// Define sensitive fields that should be removed
const SENSITIVE_ACCOUNT_FIELDS = [
  'password',
  'resetToken',
  'resetTokenExpires',
  'verificationToken',
  'magicLinkToken',
  'magicLinkExpires',
] as const;

type SensitiveAccountField = (typeof SENSITIVE_ACCOUNT_FIELDS)[number];

// Helper function to remove sensitive fields from any object
export function omitFields<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  fields: readonly K[],
): Omit<T, K> {
  const result = { ...obj };
  fields.forEach((field) => {
    delete result[field];
  });
  return result;
}

// Specific sanitizer for Account data
export function sanitizeAccount<T extends Account>(account: T): Omit<T, SensitiveAccountField> {
  return omitFields(account, SENSITIVE_ACCOUNT_FIELDS);
}
