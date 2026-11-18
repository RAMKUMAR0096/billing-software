const { CompanyMaster } = require('../../models');
const { activeWhere } = require('../../utils/status');

async function listCompanies() {
    return CompanyMaster.findAll({
        where: activeWhere(),
        attributes: ['company_id', 'company_name'],
        order: [['company_name', 'ASC']]
    });
}

module.exports = {
    listCompanies
};