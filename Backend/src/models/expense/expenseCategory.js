const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { statusField } = require('../common/statusField');

const ExpenseCategory = sequelize.define(
    'expense_category',
    {
        category_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        category_name: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true
        },
        category_type: {
            type: DataTypes.ENUM('DIRECT', 'INDIRECT'),
            allowNull: false
        },
        description: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        ...statusField()
    },
    {
        tableName: 'expense_category'
    }
);

module.exports = ExpenseCategory;