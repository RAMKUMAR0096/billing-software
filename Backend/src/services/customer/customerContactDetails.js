const { CustomerContactDetails } = require('../../models');
const { toMysqlDate } = require('../../utils/date');
const { STATUS, activeWhere, softDelete } = require('../../utils/status');

function parseContactPayload(body = {}) {
    const mobile = body.mobile || body.mobileNumber || '';
    const phone = body.phone || body.phoneNumber || '';
    const email = body.email || body.emailId || '';
    const address1 = body.address1 || '';
    const address2 = body.address2 || '';
    const fullAddress = `${address1} ${address2}`.trim() || body.address || '';

    return {
        email,
        phone: mobile,
        alternate_phone: phone,
        address: fullAddress,
        city: body.city || '',
        state: body.state || body.province || '',
        service_start_date: toMysqlDate(
            body.serviceStartDate || body.service_start_date
        )
    };
}

function flattenContact(contact) {
    if (!contact) {
        return {
            phone: '',
            email: '',
            city: '',
            state: '',
            address: ''
        };
    }

    return {
        phone: contact.phone || '',
        email: contact.email || '',
        city: contact.city || '',
        state: contact.state || '',
        address: contact.address || ''
    };
}

async function createContact(customerId, body, transaction) {
    const payload = parseContactPayload(body);

    return CustomerContactDetails.create({
        customer_id: customerId,
        ...payload,
        status: STATUS.ACTIVE
    }, { transaction });
}

async function updateContact(customerId, body, transaction) {
    const {
        phone,
        email,
        state,
        city,
        address1,
        address2,
        address
    } = body;

    const fullAddress =
        `${address1 || ''} ${address2 || ''}`.trim() || address || '';

    return CustomerContactDetails.update({
        phone: phone || '',
        email: email || '',
        state: state || '',
        city: city || '',
        address: fullAddress
    }, {
        where: activeWhere({ customer_id: customerId }),
        transaction
    });
}

async function deleteContactByCustomerId(customerId, transaction) {
    return softDelete(
        CustomerContactDetails,
        { customer_id: customerId },
        { transaction }
    );
}

module.exports = {
    parseContactPayload,
    flattenContact,
    createContact,
    updateContact,
    deleteContactByCustomerId
};