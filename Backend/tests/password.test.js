const { test } = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, isBcryptHash } = require('../src/utils/password');

test('hashes passwords and verifies bcrypt only', async () => {
    const hashed = await hashPassword('secret123');
    assert.equal(isBcryptHash(hashed), true);
    assert.equal(await verifyPassword('secret123', hashed), true);
    assert.equal(await verifyPassword('wrong', hashed), false);
    assert.equal(await verifyPassword('secret123', 'secret123'), false);
});
