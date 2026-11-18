const { User } = require('../../models');
const { hashPassword } = require('../../utils/password');
const { STATUS, activeWhere } = require('../../utils/status');

async function createUser({ username, email, password, role_id }, transaction) {
    return User.create({
        username,
        email: email || '',
        password_hash: password ? await hashPassword(password) : '',
        role_id,
        status: STATUS.ACTIVE
    }, { transaction });
}

async function upsertByRoleId(roleId, { username, email, password }, transaction) {
    if (!username) return;

    const existing = await User.findOne({
        where: activeWhere({ role_id: roleId }),
        transaction
    });

    if (existing) {
        const updates = {
            username,
            email: email || ''
        };
        if (password) {
            updates.password_hash = await hashPassword(password);
        }
        await existing.update(updates, { transaction });
        return existing;
    }

    return createUser({ username, email, password, role_id: roleId }, transaction);
}

module.exports = {
    createUser,
    upsertByRoleId
};
