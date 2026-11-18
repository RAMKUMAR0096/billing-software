const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { statusField } = require('../common/statusField');

const Customer = sequelize.define('customer', {
    customer_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    customer_name: {
        type: DataTypes.STRING(150),
        allowNull: true
    },
    company_name: {
        type: DataTypes.STRING(150),
        allowNull: true
    },
    customer_code: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    ...statusField()
}, {
    tableName: 'customer'
});

module.exports = Customer;
