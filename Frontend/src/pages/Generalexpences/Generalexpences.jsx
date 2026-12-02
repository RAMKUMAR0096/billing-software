
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../api/client";
import "./Generalexpences.css";

const initialForm = {
  date: new Date().toISOString().split("T")[0],
  name: "",
  type: "DIRECT",
  category: "",
  amount: "",
  tdsRate: "0",
  paymentMode: "CASH",
  mobile: "",
  remarks: "",
  attachment: null,
};

const PAYMENT_MODES = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "UPI", label: "UPI" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "OTHER", label: "Other" },
];

const TDS_RATES = [
  { value: "10", label: "10%" },
  { value: "5", label: "5%" },
  { value: "12", label: "12%" },
  { value: "18", label: "18%" },
  { value: "0", label: "0% - No TDS" },
];

function Generalexpences() {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [voucherSearch, setVoucherSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generatedVoucherNo, setGeneratedVoucherNo] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const categoryFieldRef = useRef(null);

  // --------------------------------------------------
  // ACTIVE EXPENSE CATEGORIES
  // --------------------------------------------------
  const activeCategories = useMemo(
    () =>
      categories.filter((category) => {
        const status = String(category.status).toUpperCase();
        return status === "ACTIVE" || status === "1";
      }),
    [categories]
  );

  const selectedCategory = activeCategories.find(
    (category) =>
      String(category.category_id) === String(form.category)
  );

  const filteredCategoryOptions = useMemo(() => {
    const query = categorySearch.trim().toLowerCase();
    if (!query) return activeCategories;

    return activeCategories.filter((category) => {
      const name = String(category.category_name || "").toLowerCase();
      const type = String(category.category_type || "").toLowerCase();
      return name.includes(query) || type.includes(query);
    });
  }, [activeCategories, categorySearch]);

  // --------------------------------------------------
  // AMOUNT AND TDS CALCULATION
  // --------------------------------------------------
  const amount = Number(form.amount) || 0;
  const tdsRate = Number(form.tdsRate) || 0;

  const tdsAmount = Number(
    ((amount * tdsRate) / 100).toFixed(2)
  );

  const netAmount = Number(
    (amount - tdsAmount).toFixed(2)
  );

  // --------------------------------------------------
  // API: LOAD EXPENSE CATEGORIES
  // --------------------------------------------------
  const loadCategories = useCallback(async () => {
    const response = await api("/api/expenses/categories?status=ACTIVE");
    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || result.message || "Failed to load expense categories"
      );
    }

    console.log("Expense categories API:", result);

    const categoryList = Array.isArray(result.data)
      ? result.data
      : [];

    setCategories(categoryList);
  }, []);

  // --------------------------------------------------
  // API: LOAD EXPENSES
  // --------------------------------------------------
  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (voucherSearch.trim()) {
        params.set("voucher_no", voucherSearch.trim());
      }

      if (fromDate) params.set("from_date", fromDate);
      if (toDate) params.set("to_date", toDate);

      if (paymentFilter !== "ALL") {
        params.set("payment_mode", paymentFilter);
      }

      if (statusFilter !== "ALL") {
        params.set("status", statusFilter);
      }

      const query = params.toString();

      const response = await api(
        `/api/expenses${query ? `?${query}` : ""}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to load expenses"
        );
      }

      setExpenses(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, [
    search,
    voucherSearch,
    fromDate,
    toDate,
    paymentFilter,
    statusFilter,
  ]);

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------
  useEffect(() => {
    async function loadData() {
      setError("");

      try {
        await Promise.all([
          loadCategories(),
          loadExpenses(),
        ]);
      } catch (err) {
        setError(err.message || "Failed to load expense data");
      }
    }

    loadData();
  }, [loadCategories, loadExpenses]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        categoryFieldRef.current &&
        !categoryFieldRef.current.contains(event.target)
      ) {
        setShowCategoryDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // --------------------------------------------------
  // FORM HANDLERS
  // --------------------------------------------------
  function updateField(event) {
    const { name, value, files } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "attachment"
          ? files?.[0] || null
          : value,
    }));
  }

  function handleCategorySearchChange(event) {
    const value = event.target.value;
    const normalized = value.trim().toLowerCase();
    const exactMatch = activeCategories.find(
      (item) => String(item.category_name || "").trim().toLowerCase() === normalized
    );

    setCategorySearch(value);
    setShowCategoryDropdown(true);
    setForm((previous) => ({
      ...previous,
      category: exactMatch ? String(exactMatch.category_id) : "",
      type: exactMatch?.category_type || "DIRECT",
    }));
  }

  function selectCategory(category) {
    setCategorySearch(category.category_name || "");
    setShowCategoryDropdown(false);
    setForm((previous) => ({
      ...previous,
      category: String(category.category_id),
      type: category.category_type || "DIRECT",
    }));
  }

  // --------------------------------------------------
  // OPEN NEW EXPENSE FORM
  // --------------------------------------------------
  async function openNewForm() {
    setEditingId(null);
    setError("");
    setSuccess("");
    setGeneratedVoucherNo("");
    setCategorySearch("");
    setShowCategoryDropdown(false);

    setForm({
      ...initialForm,
      date: new Date().toISOString().split("T")[0],
      category: "",
    });

    setShowForm(true);

    try {
      const response = await api("/api/expenses/next-voucher-no");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to generate voucher number"
        );
      }

      setGeneratedVoucherNo(result.data?.voucher_no || "");
    } catch (err) {
      setError(err.message || "Failed to generate voucher number");
    }
  }

  // --------------------------------------------------
  // CLOSE FORM
  // --------------------------------------------------
  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setCategorySearch("");
    setShowCategoryDropdown(false);
    setForm({ ...initialForm });
  }

  // --------------------------------------------------
  // API: CREATE OR UPDATE EXPENSE
  // --------------------------------------------------
  async function saveExpense(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Please enter the expense name.");
      return;
    }

    if (!form.category || !selectedCategory) {
      setError("Please select an active expense category.");
      return;
    }

    if (!form.date) {
      setError("Please select an expense date.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    if (!form.remarks.trim()) {
      setError("Please enter remarks.");
      return;
    }

    const payload = {
      expense_date: form.date,
      expense_name: form.name.trim(),
      expense_type: selectedCategory.category_type,
      category_id: Number(form.category),
      amount,
      tds_rate: tdsRate,
      tds_amount: tdsAmount,
      net_amount: netAmount,
      payment_mode: form.paymentMode,
      mobile: form.mobile.trim() || null,
      remarks: form.remarks.trim(),
    };

    setSaving(true);

    console.log("Expense Payload:", payload);
    console.log("TDS Calculation:", {
      amount,
      tdsRate,
      tdsAmount,
      netAmount,
    });

    try {
      const isEditing = editingId !== null;

      const endpoint = isEditing
        ? `/api/expenses/${editingId}`
        : "/api/expenses";

      const response = await api(endpoint, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to save expense"
        );
      }

      closeForm();

      setSuccess(
        isEditing
          ? "Expense updated successfully."
          : "Expense created successfully."
      );

      await loadExpenses();
    } catch (err) {
      setError(err.message || "Failed to save expense");
    } finally {
      setSaving(false);
    }
  }

  // --------------------------------------------------
  // EDIT EXPENSE
  // --------------------------------------------------
  function editExpense(expense) {
    if (["APPROVED", "REJECTED"].includes(expense.status)) {
      setError("Approved or rejected expenses cannot be edited.");
      return;
    }

    setError("");
    setSuccess("");
    setEditingId(expense.expense_id);

    setForm({
      date: expense.expense_date || "",
      name: expense.expense_name || "",
      type: expense.expense_type || "DIRECT",
      category: String(expense.category_id || ""),
      amount: String(expense.amount ?? ""),
      tdsRate: String(expense.tds_rate ?? 0),
      paymentMode: expense.payment_mode || "CASH",
      mobile: expense.mobile || "",
      remarks: expense.remarks || "",
      attachment: null,
    });

    const matchedCategory = activeCategories.find(
      (item) => String(item.category_id) === String(expense.category_id)
    );
    setCategorySearch(
      expense.category?.category_name || matchedCategory?.category_name || ""
    );
    setShowCategoryDropdown(false);

    setShowForm(true);
  }

  // --------------------------------------------------
  // API: APPROVE EXPENSE
  // --------------------------------------------------
  async function approveExpense(expenseId) {
    const confirmed = window.confirm(
      "Are you sure you want to approve this expense?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await api(`/api/expenses/${expenseId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "APPROVED" }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Failed to approve expense"
        );
      }

      setSuccess("Expense approved successfully.");
      await loadExpenses();
    } catch (err) {
      setError(err.message || "Failed to approve expense");
    }
  }

  // --------------------------------------------------
  // DATE AND CURRENCY HELPERS
  // --------------------------------------------------
  function formatDate(value) {
    if (!value) return "—";

    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function currency(value) {
    return Number(value || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });
  }

  function paymentLabel(value) {
    return (
      PAYMENT_MODES.find((mode) => mode.value === value)?.label || value
    );
  }

  // --------------------------------------------------
  // CLIENT-SIDE FILTERING
  // --------------------------------------------------
  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const voucherQuery = voucherSearch.trim().toLowerCase();

    return expenses.filter((expense) => {
      const matchesSearch = [
        expense.voucher_no,
        expense.expense_name,
        expense.category?.category_name,
        expense.remarks,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesVoucher = String(expense.voucher_no || "")
        .toLowerCase()
        .includes(voucherQuery);

      const matchesFrom =
        !fromDate || expense.expense_date >= fromDate;

      const matchesTo =
        !toDate || expense.expense_date <= toDate;

      const matchesPayment =
        paymentFilter === "ALL" ||
        expense.payment_mode === paymentFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        expense.status === statusFilter;

      return (
        matchesSearch &&
        matchesVoucher &&
        matchesFrom &&
        matchesTo &&
        matchesPayment &&
        matchesStatus
      );
    });
  }, [
    expenses,
    search,
    voucherSearch,
    fromDate,
    toDate,
    paymentFilter,
    statusFilter,
  ]);

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (
    <main className="ge-page">
      <header className="ge-header">
        <div>
          <h1>General Expenses</h1>
          <p>Manage expense vouchers and payments.</p>
        </div>

        <div className="ge-header-actions">
          <input
            aria-label="Search expenses"
            placeholder="Search your expenses..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <input
            aria-label="Search voucher number"
            placeholder="Voucher #"
            value={voucherSearch}
            onChange={(event) => setVoucherSearch(event.target.value)}
          />

          <button
            type="button"
            className="ge-add-button"
            onClick={openNewForm}
            title="Add expense"
          >
            +
          </button>
        </div>
      </header>

      {error && (
        <div className="ge-alert ge-alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="ge-alert ge-alert-success" role="status">
          {success}
        </div>
      )}

      <section className="ge-filters">
        <label>
          From Date
          <input
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
        </label>

        <label>
          To Date
          <input
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
          />
        </label>

        <label>
          Payment Mode
          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
          >
            <option value="ALL">All Payment Modes</option>
            {PAYMENT_MODES.map((mode) => (
              <option key={mode.value} value={mode.value}>
                {mode.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </label>
      </section>

      <section className="ge-table-card">
        <div className="ge-table-scroll">
          <table className="ge-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Date</th>
                <th>Voucher No</th>
                <th>Amount</th>
                <th>TDS Rate</th>
                <th>TDS Amount</th>
                <th>Net Amount</th>
                <th>Name</th>
                <th>Type</th>
                <th>Expense Category</th>
                <th>Payment Mode</th>
                <th>Remarks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="14" className="ge-empty">
                    Loading expenses...
                  </td>
                </tr>
              ) : filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense, index) => (
                  <tr key={expense.expense_id}>
                    <td>{index + 1}</td>
                    <td>{formatDate(expense.expense_date)}</td>
                    <td>{expense.voucher_no}</td>
                    <td>{currency(expense.amount)}</td>
                    <td>{Number(expense.tds_rate ?? 0)}%</td>
                    <td>{currency(expense.tds_amount)}</td>
                    <td>{currency(expense.net_amount)}</td>
                    <td>{expense.expense_name}</td>
                    <td>{expense.expense_type}</td>
                    <td>{expense.category?.category_name || "—"}</td>
                    <td>{paymentLabel(expense.payment_mode)}</td>
                    <td>{expense.remarks || "—"}</td>
                    <td>
                      <span
                        className={`ge-status ${String(
                          expense.status || ""
                        ).toLowerCase()}`}
                      >
                        {expense.status}
                      </span>
                    </td>
                    <td>
                      <div className="ge-row-actions">
                        {!["APPROVED", "REJECTED"].includes(
                          expense.status
                        ) && (
                          <button
                            type="button"
                            onClick={() => editExpense(expense)}
                            title="Edit expense"
                          >
                            ✎
                          </button>
                        )}

                        {expense.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => approveExpense(expense.expense_id)}
                            title="Approve expense"
                          >
                            ✓
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="14" className="ge-empty">
                    No expenses found. Click + to create your first voucher.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="ge-table-footer">
          Showing {filteredExpenses.length} of {expenses.length} items
          <button
            type="button"
            onClick={loadExpenses}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </footer>
      </section>

      {showForm && (
        <div
          className="ge-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="ge-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ge-modal-title"
          >
            <header className="ge-modal-header">
              <h2 id="ge-modal-title">
                {editingId ? "Edit Expense Voucher" : "General Voucher"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
              >
                ×
              </button>
            </header>

            <form onSubmit={saveExpense}>
              <div className="ge-form-grid">
                <label>
                  Voucher No
                  <input
                    type="text"
                    value={
                      editingId
                        ? expenses.find(
                            (item) => item.expense_id === editingId
                          )?.voucher_no || ""
                        : generatedVoucherNo || "Generating..."
                    }
                    disabled
                  />
                </label>

                <label>
                  Date *
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Enter payee or expense name"
                    required
                  />
                </label>

                <label>
                  Expense Type
                  <input
                    value={
                      selectedCategory?.category_type === "INDIRECT"
                        ? "Indirect"
                        : selectedCategory
                          ? "Direct"
                          : ""
                    }
                    disabled
                  />
                </label>

                {/* EXPENSE CATEGORY SEARCHABLE TEXTBOX */}
                <label ref={categoryFieldRef} className="ge-category-autocomplete">
                  Expense Category *
                  <input
                    type="text"
                    name="categorySearch"
                    value={categorySearch}
                    onChange={handleCategorySearchChange}
                    onFocus={() => setShowCategoryDropdown(true)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setShowCategoryDropdown(false);
                      }
                    }}
                    placeholder="Type to search expense category..."
                    autoComplete="off"
                    required
                  />

                  {showCategoryDropdown && (
                    <ul className="ge-category-dropdown" role="listbox">
                      {filteredCategoryOptions.length > 0 ? (
                        filteredCategoryOptions.map((category) => (
                          <li
                            key={category.category_id}
                            role="option"
                            aria-selected={
                              String(form.category) === String(category.category_id)
                            }
                            className={
                              String(form.category) === String(category.category_id)
                                ? "selected"
                                : ""
                            }
                            onMouseDown={(event) => {
                              event.preventDefault();
                              selectCategory(category);
                            }}
                          >
                            <span>{category.category_name}</span>
                            <small>
                              {category.category_type === "DIRECT"
                                ? "Direct"
                                : "Indirect"}
                            </small>
                          </li>
                        ))
                      ) : (
                        <li className="ge-category-empty">
                          {activeCategories.length === 0
                            ? "No active expense categories found."
                            : "No matching expense category found."}
                        </li>
                      )}
                    </ul>
                  )}

                  {activeCategories.length === 0 && (
                    <small>
                      No active expense categories found.
                    </small>
                  )}
                </label>

                <label>
                  Amount *
                  <input
                    type="number"
                    name="amount"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  TDS Rate *
                  <select
                    name="tdsRate"
                    value={form.tdsRate}
                    onChange={updateField}
                    required
                  >
                    {TDS_RATES.map((rate) => (
                      <option key={rate.value} value={rate.value}>
                        {rate.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  TDS Amount
                  <input
                    type="text"
                    value={currency(tdsAmount)}
                    readOnly
                  />
                </label>

                <label>
                  Net Amount
                  <input
                    type="text"
                    value={currency(netAmount)}
                    readOnly
                  />
                </label>

                <label>
                  Payment Type *
                  <select
                    name="paymentMode"
                    value={form.paymentMode}
                    onChange={updateField}
                    required
                  >
                    {PAYMENT_MODES.map((mode) => (
                      <option key={mode.value} value={mode.value}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Mobile
                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={updateField}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </label>

                <label className="ge-full-width">
                  Remarks *
                  <textarea
                    name="remarks"
                    value={form.remarks}
                    onChange={updateField}
                    rows="3"
                    required
                  />
                </label>

                <label className="ge-full-width">
                  Attachment
                  <input
                    type="file"
                    name="attachment"
                    onChange={updateField}
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  />
                  <small>
                    Attachment upload is not connected yet.
                    {form.attachment
                      ? ` Selected: ${form.attachment.name}`
                      : ""}
                  </small>
                </label>
              </div>

              <div className="ge-form-summary">
                <div>
                  <span>Gross Amount:</span>
                  <strong>{currency(amount)}</strong>
                </div>

                <div>
                  <span>TDS ({tdsRate}%):</span>
                  <strong>{currency(tdsAmount)}</strong>
                </div>

                <div>
                  <span>Net Payable:</span>
                  <strong>{currency(netAmount)}</strong>
                </div>
              </div>

              <footer className="ge-modal-actions">
                <button
                  type="button"
                  className="ge-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ge-primary-button"
                  disabled={saving || activeCategories.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update"
                      : "Save"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default Generalexpences;
