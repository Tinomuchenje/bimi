import { defineContract } from '@bimi/core';
import { z } from 'zod';

export const contract = defineContract({
  method: 'GET',
  path: '/api/users/:id',
  auth: 'public',
  input: z.object({ id: z.string() }),
  output: z.object({ id: z.string(), email: z.string() }),
  errors: ['NOT_FOUND'],
  sideEffects: ['db:read:users'],
});
