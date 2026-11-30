import { send, getProfile, colorFor } from './api.js';

(async () => {
  const { accounts } = await send({ type: 'LIST' });
  for (const a of accounts.filter((a) => a.email === 'test@example.com')) {
    await send({ type: 'REMOVE', id: a.id });
  }
  console.log('Clay LIST (cleaned):', await send({ type: 'LIST' }));

  console.log('Clay profile:', await getProfile());
  console.log('Clay color:', colorFor('someone@example.com'));
})();