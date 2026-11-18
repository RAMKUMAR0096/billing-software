const express = require('express');
const { savePermissions } = require('../../controllers/role');
const validate = require('../../middleware/validate');
const { rolePermissionsRules } = require('../../middleware/validators');

const router = express.Router({ mergeParams: true });

router.post('/:id/permissions', rolePermissionsRules, validate, savePermissions);

module.exports = router;
