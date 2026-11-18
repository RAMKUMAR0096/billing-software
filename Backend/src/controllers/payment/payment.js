
const paymentService = require("../../services/payment");
const asyncHandler = require("../../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const payments = await paymentService.listPayments(req.query);
  res.json({ success: true, payments });
});

const create = asyncHandler(async (req, res) => {
  const result = await paymentService.createPayment(req.body);

  res.status(201).json({
    success: true,
    ...(
      typeof result === "object"
        ? result
        : { payment_id: result }
    ),
    message: "Payment recorded successfully",
  });
});

const bulkCreate = asyncHandler(async (req, res) => {
  const result = await paymentService.createBulkPayment(req.body);

  res.status(201).json({
    success: true,
    ...result,
    message: "Bulk payment recorded successfully",
  });
});

module.exports = { list, create, bulkCreate };
