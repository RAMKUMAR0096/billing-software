const express = require('express');
const { login } = require('../../controllers/auth');
const validate = require('../../middleware/validate');
const { loginRules } = require('../../middleware/validators');

const router = express.Router();

router.post('/login', loginRules, validate, login);

module.exports = router;
