const express = require('express');
const { list, create, getById, update, createWithUser } = require('../../controllers/role');
const validate = require('../../middleware/validate');
const { roleCreateRules, roleIdRules } = require('../../middleware/validators');

const router = express.Router();

router.get('/', list);
router.post('/', roleCreateRules, validate, create);
router.post('/with-user', roleCreateRules, validate, createWithUser);
router.get('/:id', roleIdRules, validate, getById);
router.put('/:id', roleIdRules, roleCreateRules, validate, update);

module.exports = router;
