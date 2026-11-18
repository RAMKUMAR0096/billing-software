const roleService = require('../../services/role');
const asyncHandler = require('../../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const roles = await roleService.listRoles(req.query);
    res.json({ success: true, roles });
});

const getById = asyncHandler(async (req, res) => {
    const role = await roleService.getRoleById(req.params.id);
    if (!role) {
        return res.status(404).json({ success: false, error: 'Role not found' });
    }
    res.json({ success: true, role });
});

const create = asyncHandler(async (req, res) => {
    const role_id = await roleService.createRole(req.body);
    res.status(201).json({
        success: true,
        role_id,
        message: 'Role created successfully'
    });
});

const update = asyncHandler(async (req, res) => {
    await roleService.updateRole(req.params.id, req.body);
    res.json({ success: true, message: 'Role and user updated successfully' });
});

const createWithUser = asyncHandler(async (req, res) => {
    const role_id = await roleService.createRoleWithUser(req.body);
    res.status(201).json({
        success: true,
        role_id,
        message: 'Role and user created successfully'
    });
});

module.exports = {
    list,
    getById,
    create,
    update,
    createWithUser
};
