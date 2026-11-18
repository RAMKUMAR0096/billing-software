const role = require('./role');
const rolePermission = require('./rolePermission');

module.exports = {
    ...role,
    ...rolePermission
};
