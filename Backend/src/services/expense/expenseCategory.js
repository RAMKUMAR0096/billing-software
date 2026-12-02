const { ExpenseCategory } = require('../../models');
const { Op } = require('sequelize');
const { STATUS } = require('../../utils/status');

function createHttpError(message, status) {
    const error = new Error(message);
    error.status = status;
    error.statusCode = status;
    return error;
}

function normalizeStatus(value) {
    if (value === undefined) return undefined;
    if (value === 1 || value === '1' || String(value).toUpperCase() === 'ACTIVE') {
        return STATUS.ACTIVE;
    }
    if (value === 0 || value === '0' || String(value).toUpperCase() === 'INACTIVE') {
        return 0;
    }
    throw createHttpError('Invalid category status', 400);
}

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
        throw createHttpError('Category name is required', 400);
    }
    if (!['DIRECT', 'INDIRECT'].includes(data.category_type)) {
        throw createHttpError('Invalid category type', 400);
    }

    const status = data.status !== undefined
        ? normalizeStatus(data.status)
        : STATUS.ACTIVE;

    const existingCategory = await ExpenseCategory.findOne({
        where: {
            category_name: categoryName
        }
    });

    if (existingCategory) {
        throw createHttpError(`Category "${categoryName}" already exists`, 409);
    }

    return ExpenseCategory.create({
        category_name: categoryName,
        category_type: data.category_type,
        description: data.description || null,
        status
    });
}

async function updateCategory(categoryId, data) {
    const category = await ExpenseCategory.findByPk(categoryId);

    if (!category) {
        throw createHttpError('Expense category not found', 404);
    }

    const updates = {};

    if (data.category_name !== undefined) {
        const categoryName = data.category_name.trim();
        if (!categoryName) {
            throw createHttpError('Category name is required', 400);
        }
        updates.category_name = categoryName;
    }

    if (data.category_type !== undefined) {
        if (!['DIRECT', 'INDIRECT'].includes(data.category_type)) {
            throw createHttpError('Invalid category type', 400);
        }
        updates.category_type = data.category_type;
    }

    if (data.description !== undefined) {
        updates.description = data.description || null;
    }

    if (data.status !== undefined) {
        updates.status = normalizeStatus(data.status);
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