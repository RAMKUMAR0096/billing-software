const express = require('express');
const categoryRoutes = require('./expenseCategory');
const expenseRoutes = require('./expense');

const router = express.Router();

router.use('/categories', categoryRoutes);
router.use('/', expenseRoutes);

module.exports = router;