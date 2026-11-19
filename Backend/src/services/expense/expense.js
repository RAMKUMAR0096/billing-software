
const { Op } = require('sequelize');
const { Expense, ExpenseCategory } = require('../../models');

function createError(message, statusCode = 400) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// -------------------- TDS CALCULATION --------------------

function calculateTDS(amount, tdsRate = 0) {
    const rate = Number(tdsRate);

    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        throw createError('TDS rate must be between 0 and 100');
    }

    const tdsAmount = Number(
        ((amount * rate) / 100).toFixed(2)
    );

    const netAmount = Number(
        (amount - tdsAmount).toFixed(2)
    );

    return {
        tds_rate: rate,
        tds_amount: tdsAmount,
        net_amount: netAmount
    };
}


async function generateVoucherNo() {
    const lastExpense = await Expense.findOne({
        order: [['expense_id', 'DESC']]
    });

    const nextId = (lastExpense?.expense_id || 0) + 1;

    return `EXP-${String(nextId).padStart(5, '0')}`;
}

// -------------------- GET NEXT VOUCHER NUMBER --------------------

async function getNextVoucherNo() {
    return await generateVoucherNo();
}

// -------------------- GET ALL EXPENSES --------------------

async function getAllExpenses(filters = {}) {
    const where = {};

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.payment_mode) {
        where.payment_mode = filters.payment_mode;
    }

    if (filters.category_id) {
        where.category_id = Number(filters.category_id);
    }

    if (filters.from_date || filters.to_date) {
        where.expense_date = {};

        if (filters.from_date) {
            where.expense_date[Op.gte] = filters.from_date;
        }

        if (filters.to_date) {
            where.expense_date[Op.lte] = filters.to_date;
        }
    }

    if (filters.search) {
        where[Op.or] = [
            {
                voucher_no: {
                    [Op.like]: `%${filters.search}%`
                }
            },
            {
                expense_name: {
                    [Op.like]: `%${filters.search}%`
                }
            },
            {
                remarks: {
                    [Op.like]: `%${filters.search}%`
                }
            }
        ];
    }

    return Expense.findAll({
        where,
        include: [
            {
                model: ExpenseCategory,
                as: 'category',
                attributes: [
                    'category_id',
                    'category_name',
                    'category_type'
                ]
            }
        ],
        order: [
            ['expense_date', 'DESC'],
            ['expense_id', 'DESC']
        ]
    });
}

// -------------------- CREATE EXPENSE --------------------

async function createExpense(data, userId = null) {
    const requiredFields = [
        'expense_date',
        'expense_name',
        'expense_type',
        'category_id',
        'amount',
        'payment_mode'
    ];

    for (const field of requiredFields) {
        if (
            data[field] === undefined ||
            data[field] === null ||
            String(data[field]).trim() === ''
        ) {
            throw createError(`${field} is required`);
        }
    }

    const amount = Number(data.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw createError('Amount must be greater than zero');
    }

    if (!['DIRECT', 'INDIRECT'].includes(data.expense_type)) {
        throw createError('Invalid expense type');
    }

    // Validate category
    const category = await ExpenseCategory.findByPk(
    data.category_id
);

const categoryStatus = String(category?.status ?? '')
    .trim()
    .toUpperCase();

const isActiveCategory = ['ACTIVE', '1'].includes(categoryStatus);

if (!category || !isActiveCategory) {
    throw createError('Active expense category not found');
}

    if (category.category_type !== data.expense_type) {
        throw createError(
            'Expense type does not match category type'
        );
    }

    // Validate payment mode
    const allowedPaymentModes = [
        'CASH',
        'BANK_TRANSFER',
        'UPI',
        'CHEQUE',
        'OTHER'
    ];

    if (!allowedPaymentModes.includes(data.payment_mode)) {
        throw createError('Invalid payment mode');
    }

    // Calculate TDS on the backend
    const tds = calculateTDS(
        amount,
        data.tds_rate ?? 0
    );

    console.log('Received Expense Data:', data);
    console.log('Calculated TDS:', tds);

    // Generate voucher number
    const voucherNo = await generateVoucherNo();

    // Save expense with calculated TDS values
    const expense = await Expense.create({
    voucher_no: voucherNo,
    expense_date: data.expense_date,
    expense_name: data.expense_name.trim(),
    expense_type: data.expense_type,
    category_id: category.category_id,
    amount: amount,

    tds_rate: tds.tds_rate,
    tds_amount: tds.tds_amount,
    net_amount: tds.net_amount,

    payment_mode: data.payment_mode,
    mobile: data.mobile || null,
    remarks: data.remarks || null,
    attachment_path: data.attachment_path || null,
    status: 'PENDING',
    created_by: userId
});

console.log("INSERTED EXPENSE:", expense.toJSON());

const savedExpense = await Expense.findByPk(expense.expense_id);

console.log("FETCHED FROM DATABASE:", savedExpense.toJSON());

return savedExpense;
}

// -------------------- UPDATE EXPENSE --------------------

async function updateExpense(expenseId, data) {
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
        throw createError('Expense not found', 404);
    }

    if (['APPROVED', 'REJECTED'].includes(expense.status)) {
        throw createError(
            'Approved or rejected expenses cannot be edited'
        );
    }

    const updates = {};

    if (data.expense_date !== undefined) {
        updates.expense_date = data.expense_date;
    }

    if (data.expense_name !== undefined) {
        const expenseName = String(data.expense_name).trim();

        if (!expenseName) {
            throw createError('Expense name cannot be empty');
        }

        updates.expense_name = expenseName;
    }

    // Recalculate TDS whenever amount or TDS rate changes
    if (
        data.amount !== undefined ||
        data.tds_rate !== undefined
    ) {
        const finalAmount =
            data.amount !== undefined
                ? Number(data.amount)
                : Number(expense.amount);

        if (
            !Number.isFinite(finalAmount) ||
            finalAmount <= 0
        ) {
            throw createError(
                'Amount must be greater than zero'
            );
        }

        const finalTdsRate =
            data.tds_rate !== undefined
                ? data.tds_rate
                : expense.tds_rate;

        const tds = calculateTDS(
            finalAmount,
            finalTdsRate
        );

        updates.amount = finalAmount;
        updates.tds_rate = tds.tds_rate;
        updates.tds_amount = tds.tds_amount;
        updates.net_amount = tds.net_amount;
    }

    if (data.expense_type !== undefined) {
        if (!['DIRECT', 'INDIRECT'].includes(data.expense_type)) {
            throw createError('Invalid expense type');
        }

        updates.expense_type = data.expense_type;
    }

    // Validate updated category
    if (data.category_id !== undefined) {
        const category = await ExpenseCategory.findByPk(
            data.category_id
        );

        const categoryStatus = String(category?.status ?? '')
    .trim()
    .toUpperCase();

if (
    !category ||
    !['ACTIVE', '1'].includes(categoryStatus)
) {
    throw createError('Active expense category not found');
}

        updates.category_id = category.category_id;

        if (data.expense_type === undefined) {
            updates.expense_type = category.category_type;
        }
    }

    const finalCategoryId =
        updates.category_id || expense.category_id;

    const finalType =
        updates.expense_type || expense.expense_type;

    const finalCategory = await ExpenseCategory.findByPk(
        finalCategoryId
    );

    if (
        !finalCategory ||
        finalCategory.category_type !== finalType
    ) {
        throw createError(
            'Expense type does not match category type'
        );
    }

    // Validate payment mode
    if (data.payment_mode !== undefined) {
        const allowedModes = [
            'CASH',
            'BANK_TRANSFER',
            'UPI',
            'CHEQUE',
            'OTHER'
        ];

        if (!allowedModes.includes(data.payment_mode)) {
            throw createError('Invalid payment mode');
        }

        updates.payment_mode = data.payment_mode;
    }

    // Update optional fields
    for (const field of [
        'mobile',
        'remarks',
        'attachment_path'
    ]) {
        if (data[field] !== undefined) {
            updates[field] = data[field] || null;
        }
    }

    await expense.update(updates);

    return expense;
}

// -------------------- UPDATE EXPENSE STATUS --------------------

async function updateExpenseStatus(
    expenseId,
    status,
    userId = null
) {
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
        throw createError('Expense not found', 404);
    }

    if (!['APPROVED', 'REJECTED', 'PENDING'].includes(status)) {
        throw createError('Invalid expense status');
    }

    if (['APPROVED', 'REJECTED'].includes(expense.status)) {
        throw createError(
            'This expense has already been finalized'
        );
    }

    const updates = { status };

    if (status === 'APPROVED') {
        updates.approved_by = userId;
        updates.approved_at = new Date();
    }

    await expense.update(updates);

    return expense;
}

// -------------------- EXPORT SERVICES --------------------

module.exports = {
    getAllExpenses,
    createExpense,
    updateExpense,
    updateExpenseStatus,
    getNextVoucherNo
};
