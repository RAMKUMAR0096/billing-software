const dashboardService = require('../../services/dashboard');
const asyncHandler = require('../../utils/asyncHandler');

const getSummary = asyncHandler(async (req, res) => {
    const data = await dashboardService.getDashboardSummary(req.query);

    res.json({
        success: true,
        data
    });
});

module.exports = {
    getSummary
};
