import { defineRoute, effects } from '@bimi/core';
import { randomUUID } from 'node:crypto';
import { store } from '../store';
import { contract } from './api.users.post.contract';

export const createUser = defineRoute(contract, async (input, ctx) => {
  const existing = [...store.values()].find((u) => u.email === input.email);
  if (existing) ctx.fail('EMAIL_TAKEN');

  const user = { id: randomUUID(), email: input.email };

  await effects.write('users', () => {
    store.set(user.id, user);
  });

  // Seeded bug for the PoC: this side effect is real, but the contract
  // above never declares it. bimi check should catch this.
  await effects.job('send_welcome_email', () => {
    // pretend to enqueue a welcome email
  });

  return user;
});
