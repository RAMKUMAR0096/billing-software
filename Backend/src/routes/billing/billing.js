const express = require('express');
const {
  list,
  create,
  getById,
  getNextNumber
} = require('../../controllers/billing');

const validate = require('../../middleware/validate');
const { billCreateRules, billIdRules } = require('../../middleware/validators');

const router = express.Router();


router.get('/', list);
router.post('/', billCreateRules, validate, create);
router.get('/next-number', getNextNumber);

router.get('/:id', billIdRules, validate, getById);


module.exports = router;
