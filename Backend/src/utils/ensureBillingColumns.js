const { DataTypes } = require('sequelize');

async function ensureBillingColumns(sequelize) {
    const queryInterface = sequelize.getQueryInterface();
    const table = await queryInterface.describeTable('billing');

    if (!table.local_loading_charges) {
        if (table.extra_charges) {
            await queryInterface.renameColumn('billing', 'extra_charges', 'local_loading_charges');
        } else {
            await queryInterface.addColumn('billing', 'local_loading_charges', {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0,
            });
        }
    }

    if (!table.discount) {
        await queryInterface.addColumn('billing', 'discount', {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
    }
}

module.exports = ensureBillingColumns;
