const express = require('express');
const itemRoutes = require('./item');
const itemPriceRoutes = require('./itemPrice');

const router = express.Router();

router.use('/', itemRoutes);
router.use('/', itemPriceRoutes);

module.exports = router;
