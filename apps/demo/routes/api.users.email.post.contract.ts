import { defineContract } from '@bimi/core';
import { z } from 'zod';

export const contract = defineContract({
  method: 'POST',
  path: '/api/users/:id/email',
  auth: 'user',
  input: z.object({ id: z.string(), email: z.string().email() }),
  output: z.object({ id: z.string(), email: z.string() }),
  errors: ['NOT_FOUND', 'EMAIL_TAKEN'],
  sideEffects: ['db:write:users'],
});
