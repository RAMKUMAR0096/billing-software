const express = require('express');
const { getSummary } = require('../../controllers/dashboard');

const router = express.Router();

router.get('/', getSummary);

module.exports = router;
