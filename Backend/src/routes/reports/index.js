
const express = require("express");

const {
  billingReport,
  expensesReport
} = require("../../controllers/reports");

const router = express.Router();

router.get("/billing", billingReport);
router.get("/expenses", expensesReport);

module.exports = router;
