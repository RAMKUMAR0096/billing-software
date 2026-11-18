const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CompanyMaster = sequelize.define(
    'company_master',
    {
        company_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        company_name: {
            type: DataTypes.STRING(150),
            allowNull: false
        },

        status: {
            type: DataTypes.TINYINT,
            allowNull: false,
            defaultValue: 1
        },
    },
    {
        tableName: 'company_master',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
);

module.exports = CompanyMaster;