const express = require('express');
const paymentRoutes = require('./payment');

const router = express.Router();

router.use('/', paymentRoutes);

module.exports = router;
