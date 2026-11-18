const { Op } = require('sequelize');
const { STATUS } = require('./status');

const SKIP_KEYS = new Set(['page', 'limit', 'sort', 'order', 'offset']);

function normalizeValue(raw) {
    if (Array.isArray(raw)) return raw[0];
    return raw;
}

function buildWhere(query = {}, { allowedFields = [], likeFields = [] } = {}) {
    const where = {};
    const allowed = new Set(allowedFields);
    const like = new Set(likeFields);

    for (const [key, raw] of Object.entries(query || {})) {
        if (SKIP_KEYS.has(key)) continue;
        if (!allowed.has(key)) continue;

        const value = normalizeValue(raw);
        if (value === undefined || value === null || value === '') continue;

        if (like.has(key)) {
            where[key] = { [Op.like]: `%${value}%` };
        } else {
            where[key] = value;
        }
    }

    return where;
}

function applyIncludeFilters(include = [], query = {}, includeFilters = {}, likeFields = []) {
    return include.map((inc) => {
        const alias = inc.as || inc.model?.name;
        const fields = includeFilters[alias] || includeFilters[inc.model?.name] || [];
        if (!fields.length) return inc;

        const incWhere = buildWhere(query, {
            allowedFields: fields,
            likeFields: likeFields.filter((field) => fields.includes(field))
        });

        if (!Object.keys(incWhere).length) return inc;

        return {
            ...inc,
            where: { ...(inc.where || {}), ...incWhere },
            required: true
        };
    });
}

async function getAll(model, query = {}, options = {}) {
    const {
        allowedFields = [],
        likeFields = [],
        include = [],
        includeFilters = {},
        order,
        attributes,
        mapRows,
        skipIncludeStatus = [],
        includeDeleted = false
    } = options;

    const where = buildWhere(query, { allowedFields, likeFields });
    if (!includeDeleted) {
        where.status = STATUS.ACTIVE;
    }

    const includes = applyIncludeFilters(include, query, includeFilters, likeFields).map((inc) => {
        if (includeDeleted || skipIncludeStatus.includes(inc.as)) return inc;
        return {
            ...inc,
            where: { status: STATUS.ACTIVE, ...(inc.where || {}) },
            required: inc.required ?? false
        };
    });

    const rows = await model.findAll({
        where,
        include: includes,
        order,
        attributes
    });

    const plain = rows.map((row) => (row.get ? row.get({ plain: true }) : row));
    return mapRows ? mapRows(plain) : plain;
}

module.exports = {
    buildWhere,
    getAll
};
