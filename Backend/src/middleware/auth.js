
const { verifyToken } = require('../utils/jwt');

function auth(req, res, next) {
    if (req.method === 'OPTIONS') return next();

    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ')
        ? header.slice(7).trim()
        : null;

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
    }

    try {
        req.user = verifyToken(token);
        return next();
    } catch (error) {
        console.error(
            'JWT verification failed:',
            error.name,
            error.message
        );

        return res.status(401).json({
            success: false,
            error: 'Invalid or expired token'
        });
    }
}

module.exports = auth;
