const { ExpenseCategory } = require('../../models');
const { Op } = require('sequelize');

async function getAllCategories(filters = {}) {
    const where = {};

    if (filters.type) {
        where.category_type = filters.type;
    }

    if (filters.status) {
        if (filters.status.toUpperCase() === 'ACTIVE') {
            where.status = {
                [Op.or]: ['ACTIVE', '1', 1]
            };
        } else if (filters.status.toUpperCase() === 'INACTIVE') {
            where.status = {
                [Op.or]: ['INACTIVE', '0', 0]
            };
        } else {
            where.status = filters.status;
        }
    }

    if (filters.search) {
        where.category_name = {
            [Op.like]: `%${filters.search}%`
        };
    }

    return ExpenseCategory.findAll({
        where,
        order: [['category_name', 'ASC']]
    });
}

async function createCategory(data) {
    const categoryName = data.category_name?.trim();

    if (!categoryName) {
        const error = new Error('Category name is required');
        error.statusCode = 400;
        throw error;
    }
    if (!['DIRECT', 'INDIRECT'].includes(data.category_type)) {
    const error = new Error('Invalid category type');
    error.statusCode = 400;
    throw error;
}

if (
    data.status !== undefined &&
    !['ACTIVE', 'INACTIVE'].includes(data.status)
) {
    const error = new Error('Invalid category status');
    error.statusCode = 400;
    throw error;
}

    const existingCategory = await ExpenseCategory.findOne({
        where: {
            category_name: categoryName
        }
    });

    if (existingCategory) {
        const error = new Error(
            `Category "${categoryName}" already exists`
        );
        error.statusCode = 409;
        throw error;
    }

    return ExpenseCategory.create({
        category_name: categoryName,
        category_type: data.category_type,
        description: data.description || null,
        status: data.status || 'ACTIVE'
    });
}

async function updateCategory(categoryId, data) {
    const category = await ExpenseCategory.findByPk(categoryId);

    if (!category) {
        const error = new Error('Expense category not found');
        error.statusCode = 404;
        throw error;
    }

    const updates = {};

    if (data.category_name !== undefined) {
        updates.category_name = data.category_name.trim();
    }

    if (data.category_type !== undefined) {
        updates.category_type = data.category_type;
    }

    if (data.description !== undefined) {
        updates.description = data.description || null;
    }

    if (data.status !== undefined) {
        updates.status = data.status;
    }

    await category.update(updates);

    return category;
}

async function updateCategoryStatus(categoryId, status) {
    return updateCategory(categoryId, { status });
}

module.exports = {
    getAllCategories,
    createCategory,
    updateCategory,
    updateCategoryStatus
};