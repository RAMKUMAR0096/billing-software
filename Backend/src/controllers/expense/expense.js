const expenseService = require('../../services/expense/expense');

function getUserId(req) {
    return req.user?.user_id ?? req.user?.id ?? null;
}

async function getAll(req, res, next) {
    try {
        const expenses = await expenseService.getAllExpenses(req.query);

        res.json({
            success: true,
            data: expenses
        });
    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const expense = await expenseService.createExpense(
            req.body,
            getUserId(req)
        );

        res.status(201).json({
            success: true,
            message: 'Expense created successfully',
            data: expense
        });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const expense = await expenseService.updateExpense(
            req.params.id,
            req.body
        );

        res.json({
            success: true,
            message: 'Expense updated successfully',
            data: expense
        });
    } catch (error) {
        next(error);
    }
}

async function updateStatus(req, res, next) {
    try {
        const expense = await expenseService.updateExpenseStatus(
            req.params.id,
            req.body.status,
            getUserId(req)
        );

        res.json({
            success: true,
            message: 'Expense status updated successfully',
            data: expense
        });
    } catch (error) {
        next(error);
    }
}

// -------------------- GET NEXT VOUCHER NUMBER --------------------

async function getNextVoucherNo(req, res, next) {
    try {
        const voucherNo = await expenseService.getNextVoucherNo();

        res.json({
            success: true,
            data: {
                voucher_no: voucherNo
            }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAll,
    create,
    update,
    getNextVoucherNo,
    updateStatus
};
    