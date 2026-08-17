import { defineContract } from '@bimi/core';
import { z } from 'zod';

export const contract = defineContract({
  method: 'POST',
  path: '/api/users',
  auth: 'public',
  input: z.object({ email: z.string().email() }),
  output: z.object({ id: z.string(), email: z.string() }),
  errors: ['EMAIL_TAKEN'],
  sideEffects: ['db:write:users'],
});
