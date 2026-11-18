const express = require('express');

const {
  list,
  create,
  getNextCode,
  update,
  remove
} = require('../../controllers/customer');

const validate = require('../../middleware/validate');

const {
  customerCreateRules,
  customerUpdateRules
} = require('../../middleware/validators');

const router = express.Router();

router.get('/next-code', getNextCode);
router.get('/', list);
router.post('/', customerCreateRules, validate, create);
router.put('/:id', customerUpdateRules, validate, update);
router.delete('/:id', remove);

module.exports = router;