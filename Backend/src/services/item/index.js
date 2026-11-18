const item = require('./item');
const itemPrice = require('./itemPrice');

module.exports = {
    ...item,
    ...itemPrice
};
