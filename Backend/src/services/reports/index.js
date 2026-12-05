
const { Op } = require("sequelize");

const {
  Billing,
  Customer,
  Expense,
  ExpenseCategory
} = require("../../models");

async function getBillingReport(filters = {}) {
  const { fromDate, toDate, customer_id, payment_status } = filters;

  const where = {};

  // Date filter
  if (fromDate || toDate) {
    where.bill_date = {};

    if (fromDate) {
      where.bill_date[Op.gte] = new Date(`${fromDate}T00:00:00`);
    }

    if (toDate) {
      where.bill_date[Op.lte] = new Date(`${toDate}T23:59:59`);
    }
  }

  // Customer dropdown filter
  if (customer_id) {
    const id = Number(customer_id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Invalid customer selected");
    }

    where.customer_id = id;
  }

  // Payment status dropdown filter
  if (payment_status) {
    const normalizedStatus = String(payment_status).trim().toLowerCase();

    if (normalizedStatus === "paid") {
      where.payment_status = "Paid";
    } else if (normalizedStatus === "pending") {
      where.payment_status = {
        [Op.or]: [
          { [Op.in]: ["Pending", "Partial"] },
          { [Op.is]: null }
        ]
      };
    } else if (normalizedStatus !== "all") {
      throw new Error("Invalid payment status selected");
    }
  }

  return Billing.findAll({
    where,
    include: [
      {
        model: Customer,
        as: "customer"
      }
    ],
    order: [["bill_date", "DESC"]]
  });
}

async function getExpensesReport(filters = {}) {
  const { fromDate, toDate, category_id } = filters;

  const where = {};

  // Date filter
  if (fromDate || toDate) {
    where.expense_date = {};

    if (fromDate) {
      where.expense_date[Op.gte] = fromDate;
    }

    if (toDate) {
      where.expense_date[Op.lte] = toDate;
    }
  }

  // Expense category dropdown filter
  if (category_id) {
    const id = Number(category_id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("Invalid expense category selected");
    }

    where.category_id = id;
  }

  return Expense.findAll({
    where,
    include: [
      {
        model: ExpenseCategory,
        as: "category"
      }
    ],
    order: [["expense_date", "DESC"]]
  });
}

module.exports = {
  getBillingReport,
  getExpensesReport
};
