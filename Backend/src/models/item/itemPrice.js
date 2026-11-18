const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { statusField } = require('../common/statusField');

const ItemMasterPrice = sequelize.define('item_master_price', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    item_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    min_qty: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    max_qty: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    total_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
    },
    net_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
    },
    gst_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
    },
    
    ...statusField()
}, {
    tableName: 'item_master_price'
});

module.exports = ItemMasterPrice;
