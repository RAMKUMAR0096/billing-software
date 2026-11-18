
const express = require("express");
const {
  list,
  create,
  bulkCreate,
} = require("../../controllers/payment");

const validate = require("../../middleware/validate");
const {
  paymentCreateRules,
  bulkPaymentRules,
} = require("../../middleware/validators");

const router = express.Router();

router.get("/", list);

// Bulk payment route — add this
router.post("/bulk", bulkPaymentRules, validate, bulkCreate);

router.post("/", paymentCreateRules, validate, create);

module.exports = router;
