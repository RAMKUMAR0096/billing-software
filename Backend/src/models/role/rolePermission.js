const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { statusField } = require('../common/statusField');

const RolePermission = sequelize.define('role_permissions', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    role_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    module_name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    menu_item: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    ...statusField()
}, {
    tableName: 'role_permissions'
});

module.exports = RolePermission;
