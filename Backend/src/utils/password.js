const bcrypt = require('bcrypt');

const BCRYPT_ROUNDS = 10;

function isBcryptHash(value) {
    return typeof value === 'string' && /^\$2[aby]\$/.test(value);
}

async function hashPassword(plain) {
    if (!plain) return '';
    return bcrypt.hash(String(plain), BCRYPT_ROUNDS);
}

async function verifyPassword(plain, stored) {
    if (plain === undefined || plain === null || !stored) return false;
    if (!isBcryptHash(stored)) return false;
    return bcrypt.compare(String(plain), stored);
}

module.exports = {
    hashPassword,
    verifyPassword,
    isBcryptHash
};
