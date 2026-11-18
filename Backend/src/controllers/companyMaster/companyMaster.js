const companyMasterService = require('../../services/companyMaster/companyMaster');
const asyncHandler = require('../../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
    const companies = await companyMasterService.listCompanies();

    res.json({
        success: true,
        companies
    });
});

module.exports = {
    list
};