const express = require('express');
const roleRoutes = require('./role');
const rolePermissionRoutes = require('./rolePermission');

const router = express.Router();

router.use('/', roleRoutes);
router.use('/', rolePermissionRoutes);

module.exports = router;
