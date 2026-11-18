const { RolePermission } = require('../../models');
const sequelize = require('../../config/database');
const { STATUS, softDelete } = require('../../utils/status');

async function saveRolePermissions(roleId, permissions = []) {
    const transaction = await sequelize.transaction();

    try {
        await softDelete(RolePermission, { role_id: roleId }, { transaction });

        if (Array.isArray(permissions) && permissions.length) {
            await RolePermission.bulkCreate(
                permissions.map((permission) => ({
                    role_id: roleId,
                    module_name: permission.module_name,
                    menu_item: permission.menu_item,
                    status: STATUS.ACTIVE
                })),
                { transaction }
            );
        }

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

module.exports = {
    saveRolePermissions
};
