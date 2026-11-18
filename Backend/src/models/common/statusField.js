const { DataTypes } = require('sequelize');
const { STATUS } = require('../../utils/status');

function statusField() {
    return {
        status: {
            type: DataTypes.TINYINT,
            allowNull: false,
            defaultValue: STATUS.ACTIVE
        }
    };
}

module.exports = { statusField };
