
const { Customer, CustomerContactDetails } = require('../../models');
const { getAll } = require('../../utils/queryFilter');
const { STATUS, activeWhere, softDelete } = require('../../utils/status');
const sequelize = require('../../config/database');

const {
    flattenContact,
    createContact,
    updateContact,
    deleteContactByCustomerId
} = require('./customerContactDetails');

const CUSTOMER_FILTER_FIELDS = [
    'customer_id',
    'customer_code',
    'customer_name',
    'company_name'
];

const CONTACT_FILTER_FIELDS = [
    'phone',
    'email',
    'city',
    'state',
    'address'
];

const LIKE_FIELDS = [
    'customer_code',
    'customer_name',
    'company_name',
    'phone',
    'email',
    'city',
    'state',
    'address'
];

function flattenCustomer(row) {
    return {
        customer_id: row.customer_id,
        customer_name: row.customer_name,
        customer_code: row.customer_code,
        company_name: row.company_name,
        ...flattenContact(row.contact)
    };
}


function parseCustomerPayload(body = {}) {
  const customerName =
    body.customer_name ||
    body.customerName ||
    body.companyName ||
    body.selectedCompanyName ||
    body.name ||
    "";

  const selectedCompany =
    body.selectedCompanyName ||
    body.company_name ||
    "";

  return {
    customer_code: String(
      body.code ||
      body.customerCode ||
      body.customer_code ||
      ""
    ).trim(),

    customer_name: String(customerName).trim(),

    company_name: String(
      selectedCompany ||
      body.contactPerson ||
      body.companyName ||
      ""
    ).trim(),
  };
}


async function listCustomers(query = {}) {
    return getAll(Customer, query, {
        allowedFields: CUSTOMER_FILTER_FIELDS,
        likeFields: LIKE_FIELDS,
        include: [
            {
                model: CustomerContactDetails,
                as: 'contact',
                required: false
            }
        ],
        includeFilters: {
            contact: CONTACT_FILTER_FIELDS
        },
        order: [['customer_id', 'DESC']],
        mapRows: (rows) => rows.map(flattenCustomer)
    });
}

async function getNextCustomerCode() {
    const [result] = await sequelize.query(`
        SELECT MAX(
            CAST(SUBSTRING(customer_code, 5) AS UNSIGNED)
        ) AS lastNumber
        FROM customer
        WHERE customer_code REGEXP '^CUS-[0-9]+$'
    `);

    const lastNumber = Number(result[0]?.lastNumber || 0);

    return `CUS-${String(lastNumber + 1).padStart(6, '0')}`;
}

async function createCustomer(body) {
    const payload = parseCustomerPayload(body);

    if (!payload.customer_code.trim()) {
        throw new Error('Customer code is required');
    }

    if (!payload.customer_name.trim()) {
        throw new Error('Customer name is required');
    }

    const transaction = await sequelize.transaction();

    try {
        const existingCustomer = await Customer.findOne({
            where: {
                customer_code: payload.customer_code.trim()
            },
            transaction
        });

        if (existingCustomer) {
            const error = new Error('Customer code already exists');
            error.statusCode = 409;
            throw error;
        }

        const customer = await Customer.create(
            {
                customer_name: payload.customer_name.trim(),
                company_name: payload.company_name,
                customer_code: payload.customer_code.trim(),
                status: STATUS.ACTIVE
            },
            { transaction }
        );

        await createContact(customer.customer_id, body, transaction);

        await transaction.commit();

        return customer.customer_id;
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function updateCustomer(id, body) {
    const payload = parseCustomerPayload(body);

    if (!payload.customer_code.trim()) {
        throw new Error('Customer code is required');
    }

    if (!payload.customer_name.trim()) {
        throw new Error('Customer name is required');
    }

    const transaction = await sequelize.transaction();

    try {
        const customer = await Customer.findOne({
            where: activeWhere({ customer_id: id }),
            transaction
        });

        if (!customer) {
            const error = new Error('Customer not found');
            error.statusCode = 404;
            throw error;
        }

        const duplicate = await Customer.findOne({
            where: {
                customer_code: payload.customer_code.trim(),
                customer_id: { [require('sequelize').Op.ne]: id }
            },
            transaction
        });

        if (duplicate) {
            const error = new Error('Customer code already exists');
            error.statusCode = 409;
            throw error;
        }

        await customer.update(
            {
                customer_code: payload.customer_code.trim(),
                customer_name: payload.customer_name.trim(),
                company_name: payload.company_name
            },
            { transaction }
        );

        await updateContact(id, body, transaction);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

async function deleteCustomer(id) {
    const transaction = await sequelize.transaction();

    try {
        await deleteContactByCustomerId(id, transaction);

        await softDelete(
            Customer,
            { customer_id: id },
            { transaction }
        );

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

module.exports = {
    listCustomers,
    createCustomer,
    getNextCustomerCode,
    updateCustomer,
    deleteCustomer
};
