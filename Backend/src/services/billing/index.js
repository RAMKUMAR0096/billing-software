const billing = require('./billing');
const billingDetails = require('./billingDetails');

module.exports = {
    ...billing,
    ...billingDetails
};
