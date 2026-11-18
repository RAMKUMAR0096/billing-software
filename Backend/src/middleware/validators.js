const { body, param } = require('express-validator');

const loginRules = [
    body('email').trim().notEmpty().withMessage('Email or username is required'),
    body('password').notEmpty().withMessage('Password is required')
];

const customerCreateRules = [
    body('name')
        .optional({ checkFalsy: true })
        .trim(),
    body('customer_name')
        .optional({ checkFalsy: true })
        .trim(),
    body().custom((value) => {
        if (!(value.name || value.customer_name)) {
            throw new Error('Customer name is required');
        }
        return true;
    })
];

const customerUpdateRules = [
    param('id').isInt({ min: 1 }).withMessage('Valid customer id is required')
];

const itemCreateRules = [
    body().custom((value) => {
        if (!(value.item_name || value.name || value.item_code || value.code)) {
            throw new Error('Item name or code is required');
        }
        return true;
    })
];

const itemIdRules = [
    param('id').isInt({ min: 1 }).withMessage('Valid item id is required')
];

const billCreateRules = [
    body('customer_id').notEmpty().withMessage('Customer is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required')
];

const billIdRules = [
    param('id').isInt({ min: 1 }).withMessage('Valid bill id is required')
];

const paymentCreateRules = [
    body('bill_id').notEmpty().withMessage('Bill is required'),
    body('amount_paid').isFloat({ gt: 0 }).withMessage('Paid amount must be greater than 0')
];


const bulkPaymentRules = [
  body("payments")
    .isArray({ min: 1 })
    .withMessage("Select at least one bill"),

  body("payments.*.bill_id")
    .isInt({ min: 1 })
    .withMessage("Valid bill ID is required"),

  body("payments.*.amount_paid")
    .isFloat({ gt: 0 })
    .withMessage("Payment amount must be greater than zero"),

  body("payment_method")
    .optional()
    .isString()
    .trim(),
];


const roleCreateRules = [
    body('role_name').trim().notEmpty().withMessage('Role name is required')
];

const roleIdRules = [
    param('id').isInt({ min: 1 }).withMessage('Valid role id is required')
];

const rolePermissionsRules = [
    param('id').isInt({ min: 1 }).withMessage('Valid role id is required'),
    body('permissions').isArray().withMessage('Permissions must be an array')
];

module.exports = {
    loginRules,
    customerCreateRules,
    customerUpdateRules,
    itemCreateRules,
    itemIdRules,
    billCreateRules,
    billIdRules,
    paymentCreateRules,
    bulkPaymentRules,
    roleCreateRules,
    roleIdRules,
    rolePermissionsRules
};
