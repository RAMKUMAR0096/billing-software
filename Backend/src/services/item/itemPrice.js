const { ItemMasterPrice } = require('../../models');
const { STATUS, softDelete } = require('../../utils/status');

function buildTiers(body = {}) {
    const price1 = body.price_tier_1 ?? body.priceTier1;
    const price2 = body.price_tier_2 ?? body.priceTier2;
    const price3 = body.price_tier_3 ?? body.priceTier3;
    const totalPrice = body.total_price ?? body.totalPrice;

    const rawGst = body.gst;
    const parsedGst = Number(rawGst);

    const gstRate =
        rawGst === '' ||
        rawGst == null ||
        !Number.isFinite(parsedGst)
            ? 18
            : parsedGst;

    const slabs = [
        { min: 1, max: 5, price: price1 },
        { min: 6, max: 7, price: price2 },
        { min: 8, max: 10000, price: price3 },
    ];

    return slabs
        .map((slab) => {
            const rawPrice =
                slab.price !== '' && slab.price != null
                    ? slab.price
                    : slab.min === 1
                        ? totalPrice
                        : null;

            if (rawPrice == null || rawPrice === '') {
                return null;
            }

            const price = Number(rawPrice);

            // Zero is allowed for products such as VVT0031.
            if (!Number.isFinite(price) || price < 0) {
                throw new Error(
                    `Invalid price for quantity tier ${slab.min}-${slab.max}`
                );
            }

            if (!Number.isFinite(gstRate) || gstRate < 0) {
                throw new Error('Invalid GST rate');
            }

            const net = price / (1 + gstRate / 100);
            const gstAmount = price - net;

            return {
                min_qty: slab.min,
                max_qty: slab.max,
                total_price: price,
                net_amount: Number(net.toFixed(2)),
                gst_amount: Number(gstAmount.toFixed(2)),
                status: STATUS.ACTIVE,
            };
        })
        .filter(Boolean);
}

async function replaceTiers(itemId, body, transaction) {
    // Validate prices before modifying existing rows.
    const tiers = buildTiers(body);

    await softDelete(
        ItemMasterPrice,
        { item_id: itemId },
        { transaction }
    );

    if (!tiers.length) return;

    await ItemMasterPrice.bulkCreate(
        tiers.map((tier) => ({
            ...tier,
            item_id: itemId,
        })),
        { transaction }
    );
}

async function deleteTiers(itemId, transaction) {
    return softDelete(
        ItemMasterPrice,
        { item_id: itemId },
        { transaction }
    );
}

module.exports = {
    buildTiers,
    replaceTiers,
    deleteTiers,
};