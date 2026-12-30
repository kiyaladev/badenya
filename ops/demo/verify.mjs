import assert from 'node:assert/strict';

const base = 'https://badenya.naimba.com/demo-api/';
const response = await fetch(base + 'profiles.json');
assert.equal(response.status, 200);
assert.match(response.headers.get('cache-control'), /no-store/);
const accounts = await response.json();
assert.equal(accounts.length, 5);
assert.equal(new Set(accounts.map(account => account.email)).size, 5);

for (const { email, password } of accounts) {
  assert.match(email, /^(admin|fatou|moussa|aicha|koffi)@demo\.badenya\.test$/);
  const headers = { 'Content-Type': 'application/json', Origin: new URL(base).origin };
  const login = await fetch(base + 'auth/login', {
    method: 'POST', headers, body: JSON.stringify({ email, password }),
  });
  assert.equal(login.status, 200, email);
  const { data: { user, tokens } } = await login.json();
  headers.Authorization = 'Bearer ' + tokens.accessToken;
  try {
    assert.equal(user.email, email);
    const response = await fetch(base + 'groups', { headers });
    assert.equal(response.status, 200);
    const { data: { groups } } = await response.json();
    assert.ok(groups.length > 0 && groups.every(group => group.name.startsWith('[DEMO]')));
    console.log(email, groups.length, 'groupe(s) de démonstration');
  } finally {
    const logout = await fetch(base + 'auth/logout', {
      method: 'POST', headers, body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    assert.equal(logout.status, 200);
  }
}
