
const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { statusField } = require('../common/statusField');

const ItemMaster = sequelize.define('item_master', {
    item_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    item_code: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    item_name: {
        type: DataTypes.STRING(150),
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    is_editable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },

    // Additional product details
    uom: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    category: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    sub_category: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    product_type: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    hsn_sac: {
        type: DataTypes.STRING(30),
        allowNull: true
    },
    gst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    purchase_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
    },
    mrp: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
    },
    discount_mode: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    discount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true
    },
    inter_state_gst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    central_gst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    state_gst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
    },
    product_reg_no: {
        type: DataTypes.STRING(100),
        allowNull: true
    },

    ...statusField()
}, {
    tableName: 'item_master'
});

module.exports = ItemMaster;
