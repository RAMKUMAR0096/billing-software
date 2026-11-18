
const express = require('express');

const {
    list,
    create,
    getById,
    getNextCode,
    update,
    remove
} = require('../../controllers/item');

const validate = require('../../middleware/validate');

const {
    itemCreateRules,
    itemIdRules
} = require('../../middleware/validators');

const router = express.Router();

router.get('/', list);
router.post('/', itemCreateRules, validate, create);
router.get('/next-code', getNextCode);

router.get('/:id', itemIdRules, validate, getById);
router.put('/:id', itemIdRules, itemCreateRules, validate, update);
router.delete('/:id', itemIdRules, validate, remove);

module.exports = router;
