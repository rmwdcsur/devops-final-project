const assert = require('node:assert/strict');
const test = require('node:test');
const helpers = require('../src/lib/helpers');

test('password hashing stores a verifiable hash instead of the original password', async () => {
    const password = 'correct-horse-battery-staple';
    const hash = await helpers.encryptPassword(password);

    assert.notEqual(hash, password);
    assert.equal(await helpers.matchPassword(password, hash), true);
    assert.equal(await helpers.matchPassword('incorrect-password', hash), false);
});
