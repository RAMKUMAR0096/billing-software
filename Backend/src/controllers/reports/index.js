
const reportService = require("../../services/reports");
const asyncHandler = require("../../utils/asyncHandler");

const billingReport = asyncHandler(async (req, res) => {
  const data = await reportService.getBillingReport(req.query);

  res.json({
    success: true,
    data
  });
});

const expensesReport = asyncHandler(async (req, res) => {
  const data = await reportService.getExpensesReport(req.query);

  res.json({
    success: true,
    data
  });
});

module.exports = {
  billingReport,
  expensesReport
};
