const { Op } = require('sequelize');
const {
    Customer,
    Role,
    Billing,
    Expense
} = require('../../models');
const { STATUS, activeWhere } = require('../../utils/status');

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function createHttpError(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function validateDateRange(fromDate, toDate) {
    if (fromDate && !DATE_PATTERN.test(fromDate)) {
        throw createHttpError('Invalid fromDate format. Expected YYYY-MM-DD');
    }

    if (toDate && !DATE_PATTERN.test(toDate)) {
        throw createHttpError('Invalid toDate format. Expected YYYY-MM-DD');
    }

    if (fromDate && toDate && fromDate > toDate) {
        throw createHttpError('From Date cannot be after To Date');
    }
}

async function getDashboardSummary(filters = {}) {
    const fromDate = filters.fromDate ? String(filters.fromDate).trim() : '';
    const toDate = filters.toDate ? String(filters.toDate).trim() : '';

    validateDateRange(fromDate, toDate);

    const billingWhere = { status: STATUS.ACTIVE };
    if (fromDate || toDate) {
        billingWhere.bill_date = {};
        if (fromDate) {
            billingWhere.bill_date[Op.gte] = new Date(`${fromDate}T00:00:00`);
        }
        if (toDate) {
            billingWhere.bill_date[Op.lte] = new Date(`${toDate}T23:59:59`);
        }
    }

    const expenseWhere = {
        status: { [Op.ne]: 'REJECTED' }
    };
    if (fromDate || toDate) {
        expenseWhere.expense_date = {};
        if (fromDate) {
            expenseWhere.expense_date[Op.gte] = fromDate;
        }
        if (toDate) {
            expenseWhere.expense_date[Op.lte] = toDate;
        }
    }

    const [roles, users, rawBillAmount, rawExpenses] = await Promise.all([
        Role.count({ where: activeWhere() }),
        Customer.count({ where: activeWhere() }),
        Billing.sum('grand_total', { where: billingWhere }),
        Expense.sum('amount', { where: expenseWhere })
    ]);

    const billAmount = Number(Number(rawBillAmount || 0).toFixed(2));
    const expenses = Number(Number(rawExpenses || 0).toFixed(2));
    const profit = Number((billAmount - expenses).toFixed(2));

    return {
        counts: {
            roles,
            users,
            settings: 'Active'
        },
        revenue: {
            billAmount,
            expenses,
            profit
        }
    };
}

module.exports = {
    getDashboardSummary
};
