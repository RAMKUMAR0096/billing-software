const { login } = require('../../services/auth');
const { signToken } = require('../../utils/jwt');
const asyncHandler = require('../../utils/asyncHandler');

const loginHandler = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await login(email, password);
        const token = signToken({
            id: user.id,
            username: user.username,
            role: user.role,
            roleId: user.roleId
        });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user
        });
    } catch (error) {
        if (error.status === 401) {
            return res.status(401).json({
                success: false,
                error: error.message
            });
        }
        throw error;
    }
});

module.exports = { login: loginHandler };
