const express = require('express');
const customerRoutes = require('./customer');
const customerContactRoutes = require('./customerContactDetails');

const router = express.Router();

router.use('/', customerRoutes);
router.use('/', customerContactRoutes);

module.exports = router;
