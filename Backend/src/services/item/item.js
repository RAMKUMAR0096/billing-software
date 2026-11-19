
const { ItemMaster, ItemMasterPrice } = require('../../models');
const { Op } = require('sequelize');
const { getAll } = require('../../utils/queryFilter');
const {
    STATUS,
    activeWhere,
    findActive,
    softDelete
} = require('../../utils/status');
const sequelize = require('../../config/database');
const { replaceTiers, deleteTiers } = require('./itemPrice');

const ITEM_FILTER_FIELDS = [
    'item_id',
    'item_code',
    'item_name',
    'description'
];

const LIKE_FIELDS = ['item_code', 'item_name', 'description'];

const toDecimalOrNull = (value) => {
    if (value === '' || value === undefined || value === null) {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        throw new Error(`Invalid decimal value: ${value}`);
    }

    return number;
};

const toBoolean = (value) => {
    return (
        value === true ||
        value === 1 ||
        value === '1' ||
        value === 'true'
    );
};

// Supports status: 1/2 and frontend isActive: true/false.
const getProductStatus = (body, currentStatus = STATUS.ACTIVE) => {
    if (body.status !== undefined && body.status !== null) {
        return Number(body.status) === Number(STATUS.DELETED)
            ? STATUS.DELETED
            : STATUS.ACTIVE;
    }

    if (body.isActive !== undefined) {
        return toBoolean(body.isActive)
            ? STATUS.ACTIVE
            : STATUS.DELETED;
    }

    return currentStatus;
};


async function listItems(query = {}) {
    const items = await getAll(ItemMaster, query, {
        allowedFields: ITEM_FILTER_FIELDS,
        likeFields: LIKE_FIELDS,
        where: activeWhere(),
        include: [{
            model: ItemMasterPrice,
            as: 'tiers',
            required: false,
            where: activeWhere()
        }],
        order: [['item_code', 'ASC']],
        mapRows: (rows) => rows.map((item) => ({
            ...item,
            tiers: item.tiers || []
        }))
    });

    return items;
}


async function getItemById(id) {
    const item = await findActive(
        ItemMaster,
        { item_id: id },
        {
            include: [
                {
                    model: ItemMasterPrice,
                    as: 'tiers',
                    required: false,
                    where: activeWhere()
                }
            ]
        }
    );

    if (!item) return null;

    const plain = item.get({ plain: true });
    const firstTier = (plain.tiers && plain.tiers[0]) || {};

    return {
        id: plain.item_id,
        item_id: plain.item_id,

        code: plain.item_code,
        item_code: plain.item_code,

        name: plain.item_name,
        item_name: plain.item_name,

        description: plain.description,
        category: plain.category,
        sub_category: plain.sub_category,
        product_type: plain.product_type,
        hsn_sac: plain.hsn_sac,
        uom: plain.uom || '',

        purchase_price: plain.purchase_price,
        mrp: plain.mrp,
        discount_mode: plain.discount_mode,
        discount: plain.discount,

        gst: plain.gst,
        inter_state_gst: plain.inter_state_gst,
        central_gst: plain.central_gst,
        state_gst: plain.state_gst,

        product_reg_no: plain.product_reg_no,
        is_editable: plain.is_editable,
        status: plain.status,
        isActive: Number(plain.status) === Number(STATUS.ACTIVE),

        tiers: plain.tiers || [],

        sellingPrice: firstTier.total_price ?? '',
        purchasePrice: firstTier.net_amount ?? '',
        gst_amount: firstTier.gst_amount ?? ''
    };
}

async function getNextItemCode() {
    const existingItems = await ItemMaster.findAll({
        attributes: ['item_code'],
        where: {
            item_code: {
                [Op.like]: 'VVT%'
            }
        }
    });

    let maxNumber = 0;

    for (const item of existingItems) {
        const match = String(item.item_code || '').match(/^VVT(\d+)$/i);

        if (match) {
            maxNumber = Math.max(maxNumber, Number(match[1]));
        }
    }

    return `VVT${String(maxNumber + 1).padStart(4, '0')}`;
}

async function createItem(body) {
    const item_name = body.item_name ?? body.name;
    const description = body.description ?? '';

    const transaction = await sequelize.transaction();

    try {
        const existingItems = await ItemMaster.findAll({
            attributes: ['item_code'],
            where: {
                item_code: {
                    [Op.like]: 'VVT%'
                }
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        let maxNumber = 0;

        for (const existingItem of existingItems) {
            const match = String(existingItem.item_code || '')
                .match(/^VVT(\d+)$/i);

            if (match) {
                maxNumber = Math.max(maxNumber, Number(match[1]));
            }
        }

        const item_code =
            `VVT${String(maxNumber + 1).padStart(4, '0')}`;

        const item = await ItemMaster.create(
            {
                item_code,
                item_name,
                description,

                uom: body.uom || null,
                category: body.category || null,

                sub_category:
                    body.sub_category ?? body.subCategory ?? null,

                product_type:
                    body.product_type ?? body.productType ?? null,

                hsn_sac:
                    body.hsn_sac ?? body.hsnSac ?? null,

                gst: toDecimalOrNull(body.gst),

                purchase_price: toDecimalOrNull(
                    body.purchase_price ?? body.purchasePrice
                ),

                mrp: toDecimalOrNull(body.mrp),

                discount_mode:
                    body.discount_mode ?? body.discountMode ?? null,

                discount: toDecimalOrNull(body.discount),

                inter_state_gst: toDecimalOrNull(
                    body.inter_state_gst ?? body.interStateGst
                ),

                central_gst: toDecimalOrNull(
                    body.central_gst ?? body.centralGst
                ),

                state_gst: toDecimalOrNull(
                    body.state_gst ?? body.stateGst
                ),

                product_reg_no:
                    body.product_reg_no ?? body.productRegNo ?? null,

                is_editable: toBoolean(
                    body.is_editable ?? body.isEditable
                ),

                // Save Active = 1, Inactive = 2.
                status: getProductStatus(body)
            },
            { transaction }
        );

        await replaceTiers(item.item_id, body, transaction);

        await transaction.commit();

        return {
            item_id: item.item_id,
            item_code: item.item_code,
            item_name: item.item_name,
            status: item.status
        };
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        throw error;
    }
}

async function updateItem(id, body) {
    const transaction = await sequelize.transaction();

    try {
        const item = await ItemMaster.findOne({
            where: activeWhere({ item_id: id }),
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!item) {
            await transaction.rollback();
            return false;
        }

        const item_code =
            body.item_code ?? body.itemCode ?? item.item_code;

        const item_name =
            body.item_name ?? body.itemName ?? body.name ?? item.item_name;

        const description =
            body.description ?? item.description;

        const uom =
            body.uom ?? item.uom;

        const category =
            body.category ?? item.category;

        const sub_category =
            body.sub_category ?? body.subCategory ?? item.sub_category;

        const product_type =
            body.product_type ?? body.productType ?? item.product_type;

        const hsn_sac =
            body.hsn_sac ?? body.hsnSac ?? item.hsn_sac;

        const purchase_price =
            body.purchase_price !== undefined ||
            body.purchasePrice !== undefined
                ? toDecimalOrNull(
                    body.purchase_price ?? body.purchasePrice
                )
                : item.purchase_price;

        const mrp =
            body.mrp !== undefined
                ? toDecimalOrNull(body.mrp)
                : item.mrp;

        const discount_mode =
            body.discount_mode ?? body.discountMode ?? item.discount_mode;

        const discount =
            body.discount !== undefined
                ? toDecimalOrNull(body.discount)
                : item.discount;

        const gst =
            body.gst !== undefined
                ? toDecimalOrNull(body.gst)
                : item.gst;

        const inter_state_gst =
            body.inter_state_gst !== undefined ||
            body.interStateGst !== undefined
                ? toDecimalOrNull(
                    body.inter_state_gst ?? body.interStateGst
                )
                : item.inter_state_gst;

        const central_gst =
            body.central_gst !== undefined ||
            body.centralGst !== undefined
                ? toDecimalOrNull(
                    body.central_gst ?? body.centralGst
                )
                : item.central_gst;

        const state_gst =
            body.state_gst !== undefined ||
            body.stateGst !== undefined
                ? toDecimalOrNull(
                    body.state_gst ?? body.stateGst
                )
                : item.state_gst;

        const product_reg_no =
            body.product_reg_no ?? body.productRegNo ?? item.product_reg_no;

        const is_editable =
            body.is_editable !== undefined ||
            body.isEditable !== undefined
                ? toBoolean(body.is_editable ?? body.isEditable)
                : item.is_editable;

        // Save the selected Active/Inactive status.
        const status = getProductStatus(body, item.status);

        await item.update(
            {
                item_code,
                item_name,
                description,
                uom,
                category,
                sub_category,
                product_type,
                hsn_sac,
                purchase_price,
                mrp,
                discount_mode,
                discount,
                gst,
                inter_state_gst,
                central_gst,
                state_gst,
                product_reg_no,
                is_editable,
                status
            },
            { transaction }
        );

        // Preserve existing price-tier update behavior.
        await replaceTiers(id, body, transaction);

        await transaction.commit();

        return true;
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        throw error;
    }
}

async function deleteItem(id) {
    const transaction = await sequelize.transaction();

    try {
        const item = await ItemMaster.findOne({
            where: activeWhere({ item_id: id }),
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!item) {
            await transaction.rollback();
            return false;
        }

        await deleteTiers(id, transaction);

        const deleted = await softDelete(
            ItemMaster,
            { item_id: id },
            { transaction }
        );

        await transaction.commit();

        return deleted > 0;
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        throw error;
    }
}

module.exports = {
    listItems,
    getItemById,
    createItem,
    getNextItemCode,
    updateItem,
    deleteItem
};
