const STATUS = {
    ACTIVE: 1,
    DELETED: 2
};

function activeWhere(extra = {}) {
    return {
        status: STATUS.ACTIVE,
        ...extra
    };
}

async function softDelete(model, where, options = {}) {
    const [count] = await model.update(
        { status: STATUS.DELETED },
        {
            ...options,
            where: {
                ...where,
                status: STATUS.ACTIVE
            }
        }
    );
    return count;
}

async function findActive(model, where, options = {}) {
    return model.findOne({
        ...options,
        where: activeWhere(where)
    });
}

module.exports = {
    STATUS,
    activeWhere,
    softDelete,
    findActive
};
