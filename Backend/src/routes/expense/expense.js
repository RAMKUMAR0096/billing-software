const express = require('express');
const controller = require('../../controllers/expense/expense');

const router = express.Router();

router.get('/', controller.getAll);
router.post('/', controller.create);
router.get('/next-voucher-no', controller.getNextVoucherNo);
router.put('/:id', controller.update);
router.patch('/:id/status', controller.updateStatus);

module.exports = router;