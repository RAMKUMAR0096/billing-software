const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Expense = sequelize.define(
    'expense',
    {
        expense_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        voucher_no: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true
        },
        expense_date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        expense_name: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        expense_type: {
            type: DataTypes.ENUM('DIRECT', 'INDIRECT'),
            allowNull: false
        },
        category_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'expense_category',
                key: 'category_id'
            }
        },
        amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            validate: {
                min: 0.01
            }
        },
        tds_rate: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
        min: 0,
        max: 100
    }
},
tds_amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0
},
        net_amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },
        payment_mode: {
            type: DataTypes.ENUM(
                'CASH',
                'BANK_TRANSFER',
                'UPI',
                'CHEQUE',
                'OTHER'
            ),
            allowNull: false
        },
        mobile: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        remarks: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        attachment_path: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM(
                'DRAFT',
                'PENDING',
                'APPROVED',
                'REJECTED'
            ),
            allowNull: false,
            defaultValue: 'PENDING'
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        approved_by: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        approved_at: {
            type: DataTypes.DATE,
            allowNull: true
        }
    },
    {
        tableName: 'expense'
    }
);

module.exports = Expense;