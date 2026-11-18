const { Role, RolePermission, User } = require('../../models');
const { getAll } = require('../../utils/queryFilter');
const sequelize = require('../../config/database');
const { createUser, upsertByRoleId } = require('../auth');
const { saveRolePermissions } = require('./rolePermission');
const { STATUS, activeWhere, findActive } = require('../../utils/status');

const ROLE_FILTER_FIELDS = ['role_id', 'role_code', 'role_name', 'role_status', 'landing_page'];
const LIKE_FIELDS = ['role_code', 'role_name', 'role_status', 'landing_page', 'description', 'module_name', 'menu_item'];

function mapRoleForApi(role) {
    return {
        ...role,
        status: role.role_status || 'Active'
    };
}

async function listRoles(query = {}) {
    const filters = { ...query };
    if (filters.status === 'Active' || filters.status === 'Inactive') {
        filters.role_status = filters.status;
        delete filters.status;
    }

    return getAll(Role, filters, {
        allowedFields: ROLE_FILTER_FIELDS,
        likeFields: LIKE_FIELDS,
        include: [{ model: RolePermission, as: 'permissions', required: false }],
        includeFilters: { permissions: ['module_name', 'menu_item'] },
        order: [['role_id', 'DESC']],
        mapRows: (rows) => rows.map((role) => {
            const mapped = mapRoleForApi(role);
            return {
                ...mapped,
                permissions: (role.permissions || []).map(
                    (permission) => `${permission.module_name}:${permission.menu_item}`
                )
            };
        })
    });
}

async function getRoleById(id) {
    const role = await findActive(Role, { role_id: id }, {
        include: [{
            model: User,
            as: 'users',
            required: false,
            attributes: ['username', 'email'],
            where: activeWhere()
        }]
    });

    if (!role) return null;

    const plain = role.get({ plain: true });
    const user = (plain.users && plain.users[0]) || {};
    delete plain.users;

    return {
        ...mapRoleForApi(plain),
        username: user.username,
        email: user.email
    };
}

async function createRole(body, transaction) {
    const {
        role_code,
        role_name,
        description,
        status,
        landing_page
    } = body;

    return Role.create({
        role_code: role_code || '',
        role_name: role_name || '',
        description: description || '',
        role_status: status || 'Active',
        landing_page: landing_page || 'Company',
        status: STATUS.ACTIVE
    }, { transaction });
}

async function updateRole(id, body) {
    const {
        role_code,
        role_name,
        description,
        status,
        landing_page,
        username,
        email,
        password
    } = body;

    const transaction = await sequelize.transaction();

    try {
        await Role.update({
            role_code: role_code || '',
            role_name: role_name || '',
            description: description || '',
            role_status: status || 'Active',
            landing_page: landing_page || 'Company'
        }, {
            where: activeWhere({ role_id: id }),
            transaction
        });

        await upsertByRoleId(id, { username, email, password }, transaction);
        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function createRoleWithUser(body) {
    const { username, email, password } = body;
    const transaction = await sequelize.transaction();

    try {
        const role = await createRole(body, transaction);

        if (username && password) {
            await createUser({
                username,
                email,
                password,
                role_id: role.role_id
            }, transaction);
        }

        await transaction.commit();
        return role.role_id;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function createRoleOnly(body) {
    const role = await createRole(body);
    return role.role_id;
}

module.exports = {
    listRoles,
    getRoleById,
    createRole: createRoleOnly,
    updateRole,
    createRoleWithUser,
    saveRolePermissions
};
