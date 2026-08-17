import { beforeEach, describe, expect, test } from 'bun:test';
import { createUser } from './routes/api.users.post';
import { getUser } from './routes/api.users.get';
import { updateUserEmail } from './routes/api.users.email.post';
import { store } from './store';

beforeEach(() => store.clear());

describe('demo routes', () => {
  test('createUser writes a real entry to the store', async () => {
    const user = await createUser({ email: 'a@example.com' });
    expect(store.get(user.id)).toEqual(user);
  });

  test('getUser reads an existing user', async () => {
    const created = await createUser({ email: 'b@example.com' });
    const fetched = await getUser({ id: created.id });
    expect(fetched).toEqual(created);
  });

  test('updateUserEmail mutates the store', async () => {
    const created = await createUser({ email: 'c@example.com' });
    const updated = await updateUserEmail({ id: created.id, email: 'c2@example.com' });
    expect(updated.email).toBe('c2@example.com');
    expect(store.get(created.id)?.email).toBe('c2@example.com');
  });
});
