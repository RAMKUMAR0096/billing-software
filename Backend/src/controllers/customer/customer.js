const customerService = require('../../services/customer');
const asyncHandler = require('../../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const customers = await customerService.listCustomers(req.query);
    res.json({ success: true, customers });
});

const create = asyncHandler(async (req, res) => {
    const customer_id = await customerService.createCustomer(req.body);
    res.status(201).json({
        success: true,
        customer_id,
        message: 'Customer saved successfully'
    });
});

const update = asyncHandler(async (req, res) => {
    await customerService.updateCustomer(req.params.id, req.body);
    res.json({ success: true, message: 'Customer updated successfully' });
});

const remove = asyncHandler(async (req, res) => {
    await customerService.deleteCustomer(req.params.id);
    res.json({ success: true, message: 'Customer deleted successfully' });
});

const getNextCode = asyncHandler(async (req, res) => {
    const customer_code = await customerService.getNextCustomerCode();
    res.json({
        success: true,
        customer_code
    });
});

module.exports = { list, create, getNextCode, update, remove };
