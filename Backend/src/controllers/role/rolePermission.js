const { saveRolePermissions } = require('../../services/role');
const asyncHandler = require('../../utils/asyncHandler');

const savePermissions = asyncHandler(async (req, res) => {
    await saveRolePermissions(req.params.id, req.body.permissions);
    res.json({ success: true, message: 'Permissions updated successfully' });
});

module.exports = { savePermissions };
