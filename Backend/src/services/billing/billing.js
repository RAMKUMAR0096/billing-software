const { Billing, BillingDetails, BillingPayment, Customer, ItemMaster } = require('../../models');
const { getAll } = require('../../utils/queryFilter');
const { STATUS, activeWhere, findActive } = require('../../utils/status');
const sequelize = require('../../config/database');
const { processBillItems, mapBillItems, createBillDetails } = require('./billingDetails');

const BILL_FILTER_FIELDS = ['bill_id', 'customer_id', 'bill_type', 'payment_status'];
const LIKE_FIELDS = ['bill_type', 'payment_status', 'customer_name'];

async function listBills(query = {}) {
    return getAll(Billing, query, {
        allowedFields: BILL_FILTER_FIELDS,
        likeFields: LIKE_FIELDS,
        include: [
            { model: Customer, as: 'customer', required: false, attributes: ['customer_id', 'customer_name'] },
            { model: BillingPayment, as: 'payments', required: false, attributes: ['amount_paid'] }
        ],
        includeFilters: { customer: ['customer_name'] },
        skipIncludeStatus: ['customer'],
        order: [['bill_id', 'DESC']],
        mapRows: (rows) => rows.map((bill) => {
            const amountPaid = (bill.payments || []).reduce(
                (sum, payment) => sum + Number(payment.amount_paid || 0),
                0
            );
            const grandTotal = Number(bill.grand_total || 0);
            return {
                bill_id: bill.bill_id,
                bill_date: bill.bill_date || bill.createdAt || bill.created_at || null,
                bill_number: bill.bill_number,
                customer_name: bill.customer?.customer_name || 'Walk-in',
                total_amount: bill.grand_total,
                extra_charges: bill.extra_charges,
                bill_type: bill.bill_type,
                amount_paid: amountPaid,
                pending: grandTotal - amountPaid
            };
        })
    });
}

async function getBillById(id) {
    const bill = await findActive(Billing, { bill_id: id }, {
        include: [
            { model: Customer, as: 'customer', required: false, attributes: ['customer_name'] },
            {
                model: BillingDetails,
                as: 'details',
                required: false,
                where: activeWhere(),
                include: [{
    model: ItemMaster,
    as: 'item',
    required: false,
    attributes: ['item_name', 'uom']
}]
            },
            {
                model: BillingPayment,
                as: 'payments',
                required: false,
                where: activeWhere()
            }
        ]
    });

    if (!bill) return null;

    const plain = bill.get({ plain: true });

    return {
    bill: {
        bill_id: plain.bill_id,
        bill_number: plain.bill_number,
        bill_date: plain.bill_date || plain.createdAt || plain.created_at || null,
        sub_total: plain.sub_total,
        cgst_total: plain.cgst_total,
        sgst_total: plain.sgst_total,
        extra_charges: Number(plain.extra_charges || 0),
        grand_total: plain.grand_total,
        bill_type: plain.bill_type,
        clientName: plain.customer?.customer_name
    },
    items: mapBillItems(plain.details || []),
    payments: (plain.payments || []).map((payment) => ({
        payment_id: payment.payment_id,
        amount_paid: payment.amount_paid,
        payment_method: payment.payment_method,
        payment_date: payment.payment_date,
        transaction_reference: payment.transaction_reference
    }))
};
}



async function createBill(body) {
    const {
        customer_id,
        items,
        bill_type,
        extra_charges = 0,
    } = body;

    const selectedBillType = bill_type || 'with_gst';

    // Validate bill items
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('At least one bill item is required');
    }

    // Validate extra charges
    const extraCharges = Number(extra_charges);

    if (!Number.isFinite(extraCharges) || extraCharges < 0) {
        throw new Error('Extra charges must be a valid non-negative amount');
    }

    // Calculate item totals and GST
    const {
        sub_total,
        cgst_total,
        sgst_total,
        grand_total: itemsGrandTotal,
        processedItems,
    } = await processBillItems(items, selectedBillType);

    // Add extra charges to the calculated total
    const grand_total =
        Number(itemsGrandTotal) + extraCharges;

    const transaction = await sequelize.transaction();

    try {
        const bill = await Billing.create(
    {
        customer_id,
        bill_date: new Date(),
        sub_total,
        cgst_total,
        sgst_total,
        extra_charges: extraCharges,
        grand_total,
        bill_type: selectedBillType,
        status: STATUS.ACTIVE,
    },
    { transaction }
);

// Generate formatted bill number from the database ID
const billNumber = `VVT-${String(bill.bill_id).padStart(4, '0')}`;

// Save formatted number in MySQL
await bill.update(
    { bill_number: billNumber },
    { transaction }
);

await createBillDetails(
    bill.bill_id,
    processedItems,
    transaction
);

await transaction.commit();

return {
    bill_id: bill.bill_id,
    bill_number: billNumber,
    extra_charges: extraCharges,
    grand_total,
};
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}




async function getNextBillNumber() {
  const lastBill = await Billing.max('bill_id');
  return (Number(lastBill) || 0) + 1;
}

module.exports = {
    listBills,
    getBillById,
    createBill,
    getNextBillNumber
};
