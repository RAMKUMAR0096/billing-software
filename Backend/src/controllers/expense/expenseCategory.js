const categoryService = require('../../services/expense/expenseCategory');

async function getAll(req, res, next) {
    try {
        const categories = await categoryService.getAllCategories({
            type: req.query.type,
            status: req.query.status,
            search: req.query.search
        });

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const category = await categoryService.createCategory(req.body);

        res.status(201).json({
            success: true,
            message: 'Expense category created successfully',
            data: category
        });
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const category = await categoryService.updateCategory(
            req.params.id,
            req.body
        );

        res.json({
            success: true,
            message: 'Expense category updated successfully',
            data: category
        });
    } catch (error) {
        next(error);
    }
}

async function updateStatus(req, res, next) {
    try {
        const category = await categoryService.updateCategoryStatus(
            req.params.id,
            req.body.status
        );

        res.json({
            success: true,
            message: 'Expense category status updated successfully',
            data: category
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAll,
    create,
    update,
    updateStatus
};