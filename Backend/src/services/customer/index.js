const customer = require('./customer');
const customerContactDetails = require('./customerContactDetails');

module.exports = {
    ...customer,
    ...customerContactDetails
};
