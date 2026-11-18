const { Op } = require('sequelize');
const { User, Role, RolePermission } = require('../../models');
const { verifyPassword, hashPassword, isBcryptHash } = require('../../utils/password');
const { STATUS, activeWhere } = require('../../utils/status');

async function login(email, password) {
    const user = await User.findOne({
        where: {
            status: STATUS.ACTIVE,
            [Op.or]: [{ email }, { username: email }]
        },
        include: [{
            model: Role,
            as: 'role',
            required: false,
            where: activeWhere(),
            include: [{
                model: RolePermission,
                as: 'permissions',
                required: false,
                where: activeWhere()
            }]
        }]
    });

    if (!user) {
        const error = new Error('Invalid username/email or password');
        error.status = 401;
        throw error;
    }

    let valid = false;
    if (isBcryptHash(user.password_hash)) {
        valid = await verifyPassword(password, user.password_hash);
    } else if (String(password) === String(user.password_hash)) {
        user.password_hash = await hashPassword(password);
        await user.save();
        valid = true;
    }

    if (!valid) {
        const error = new Error('Invalid username/email or password');
        error.status = 401;
        throw error;
    }

    const role = user.role || {};
    const permissions = (role.permissions || []).map(
        (permission) => `${permission.module_name}:${permission.menu_item}`
    );

    return {
        id: user.user_id,
        username: user.username,
        email: user.email,
        role: role.role_name,
        roleId: role.role_id,
        landingPage: role.landing_page || '/dashboard',
        permissions
    };
}

module.exports = { login };
