import { defineRoute, effects } from '@bimi/core';
import { store } from '../store';
import { contract } from './api.users.get.contract';

export const getUser = defineRoute(contract, async (input, ctx) => {
  const user = await effects.read('users', () => store.get(input.id));
  if (!user) ctx.fail('NOT_FOUND');
  return user;
});
