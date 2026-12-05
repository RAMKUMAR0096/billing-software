const billingService = require('../../services/billing');
const asyncHandler = require('../../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const bills = await billingService.listBills(req.query);
    res.json({ success: true, bills });
});

const getById = asyncHandler(async (req, res) => {
    const result = await billingService.getBillById(req.params.id);
    if (!result) {
        return res.status(404).json({ success: false, error: 'Bill not found' });
    }
    res.json({ success: true, ...result });
});

const create = asyncHandler(async (req, res) => {
    const result = await billingService.createBill(req.body);

    res.status(201).json({
        success: true,
        bill_id: result.bill_id,
        bill_number: result.bill_number,
        local_loading_charges: result.local_loading_charges,
        discount: result.discount,
        grand_total: result.grand_total
    });
});

const getNextNumber = asyncHandler(async (req, res) => {
  const nextBillNumber = await billingService.getNextBillNumber();

  res.json({
    success: true,
    nextBillNumber
  });
});


module.exports = { list, getById, create , getNextNumber };
