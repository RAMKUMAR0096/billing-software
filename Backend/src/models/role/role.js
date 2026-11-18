const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { statusField } = require('../common/statusField');

const Role = sequelize.define('roles', {
    role_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    role_code: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    role_name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    role_status: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    landing_page: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    ...statusField()
}, {
    tableName: 'roles'
});

module.exports = Role;
