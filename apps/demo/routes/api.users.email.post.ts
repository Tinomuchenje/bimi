import { defineRoute, effects } from '@bimi/core';
import { store } from '../store';
import { contract } from './api.users.email.post.contract';

export const updateUserEmail = defineRoute(contract, async (input, ctx) => {
  const user = store.get(input.id);
  if (!user) ctx.fail('NOT_FOUND');

  const taken = [...store.values()].some((u) => u.id !== input.id && u.email === input.email);
  if (taken) ctx.fail('EMAIL_TAKEN');

  const updated = { ...user, email: input.email };

  await effects.write('users', () => {
    store.set(updated.id, updated);
  });

  return updated;
});
