const express = require('express');
const billingRoutes = require('./billing');
const billingDetailsRoutes = require('./billingDetails');

const router = express.Router();

router.use('/', billingRoutes);
router.use('/', billingDetailsRoutes);

module.exports = router;
