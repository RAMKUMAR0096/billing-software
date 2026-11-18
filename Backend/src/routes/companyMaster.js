const express = require('express');
const { list } = require('../controllers/companyMaster/companyMaster');

const router = express.Router();

router.get('/', list);

module.exports = router;