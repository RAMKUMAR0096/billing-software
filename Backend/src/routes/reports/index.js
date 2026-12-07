
const express = require("express");

const {
  reportCompanies,
  billingReport,
  expensesReport
} = require("../../controllers/reports");

const router = express.Router();

router.get("/companies", reportCompanies);
router.get("/billing", billingReport);
router.get("/expenses", expensesReport);

module.exports = router;
