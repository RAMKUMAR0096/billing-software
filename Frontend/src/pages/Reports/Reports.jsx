
import { useEffect, useState } from "react";
import { api } from "../../api/client";
import "./Reports.css";

function Reports() {
  const [reportType, setReportType] = useState("billing");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Dropdown data
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);

  // Selected dropdown values
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Report data
  const [reportData, setReportData] = useState([]);

  const [loading, setLoading] = useState(false);
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [error, setError] = useState("");

  // ==============================
  // LOAD CUSTOMER DROPDOWN
  // ==============================

  const loadCustomers = async () => {
  try {
    const response = await api("/api/customers");
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to load customers");
    }

    console.log("Customers:", result.customers);

    setCustomers(result.customers || []);
  } catch (error) {
    console.error("Customer loading error:", error);
    setError(error.message);
  }
};

  // ==============================
  // LOAD EXPENSE CATEGORIES
  // ==============================

  const loadCategories = async () => {
    try {
      const response = await api(
        "/api/expenses/categories?status=ACTIVE"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Failed to load categories"
        );
      }

      setCategories(
        Array.isArray(result.data)
          ? result.data
          : []
      );
    } catch (error) {
      setError(error.message);
    }
  };

  // Load dropdown data when page opens
  useEffect(() => {
    const loadDropdowns = async () => {
      setDropdownLoading(true);

      await Promise.all([
        loadCustomers(),
        loadCategories(),
      ]);

      setDropdownLoading(false);
    };

    loadDropdowns();
  }, []);

  // ==============================
  // LOAD BILLING REPORT
  // ==============================

  const loadBillingReport = async () => {
    const params = new URLSearchParams();

    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);

    if (selectedCustomer) {
      params.append("customer_id", selectedCustomer);
    }

    const response = await api(
      `/api/reports/billing?${params.toString()}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Failed to load billing report"
      );
    }

    setReportData(
      Array.isArray(result.data) ? result.data : []
    );
  };

  // ==============================
  // LOAD EXPENSE REPORT
  // ==============================

  const loadExpensesReport = async () => {
    const params = new URLSearchParams();

    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);

    if (selectedCategory) {
      params.append("category_id", selectedCategory);
    }

    const response = await api(
      `/api/reports/expenses?${params.toString()}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Failed to load expenses report"
      );
    }

    setReportData(
      Array.isArray(result.data) ? result.data : []
    );
  };

  // ==============================
  // SEARCH REPORT
  // ==============================

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError("");
      setReportData([]);

      if (fromDate && toDate && fromDate > toDate) {
        throw new Error(
          "From Date cannot be after To Date"
        );
      }

      if (reportType === "billing") {
        await loadBillingReport();
      } else {
        await loadExpensesReport();
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // CHANGE REPORT TYPE
  // ==============================

  const handleReportChange = (value) => {
    setReportType(value);

    setSelectedCustomer("");
    setSelectedCategory("");

    setReportData([]);
    setError("");
  };

  // ==============================
  // FORMAT CURRENCY
  // ==============================

  const formatAmount = (value) => {
    return Number(value || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // ==============================
  // FORMAT DATE
  // ==============================

  const formatDate = (value) => {
    if (!value) return "-";
    return String(value).slice(0, 10);
  };

  // ==============================
  // PRINT REPORT
  // ==============================

const handlePrint = () => {
  if (!reportData || reportData.length === 0) {
    alert("Please search and load report data before printing.");
    return;
  }

  window.print();
};


  return (
    <div className="reports-page">

      <h2>Reports</h2>

      {/* REPORT FILTER CARD */}

      <div className="reports-card">

        <label>Select Report</label>

        <select
          value={reportType}
          onChange={(e) =>
            handleReportChange(e.target.value)
          }
        >
          <option value="billing">
            Billing Report
          </option>

          <option value="expenses">
            General Expenses Report
          </option>
        </select>

        {/* BILLING CUSTOMER DROPDOWN */}

        {reportType === "billing" && (
          <div className="report-single-filter">
            <label>Customer Name</label>

            <select
  value={selectedCustomer}
  onChange={(e) => setSelectedCustomer(e.target.value)}
>
  <option value="">All Customers</option>

  {customers.map((customer) => (
    <option
      key={customer.customer_id}
      value={customer.customer_id}
    >
      {customer.customer_name} ({customer.customer_code})
    </option>
  ))}
</select>
          </div>
        )}

        {/* EXPENSE CATEGORY DROPDOWN */}

        {reportType === "expenses" && (
          <div className="report-single-filter">
            <label>Expense Category</label>

            <select
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value)
              }
              disabled={dropdownLoading}
            >
              <option value="">
                All Categories
              </option>

              {categories.map((category) => (
                <option
                  key={category.category_id}
                  value={category.category_id}
                >
                  {category.category_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* DATE FILTERS */}

        <div className="report-filters">

          <div>
            <label>From Date</label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) =>
                setFromDate(e.target.value)
              }
            />
          </div>

          <div>
            <label>To Date</label>

            <input
              type="date"
              value={toDate}
              onChange={(e) =>
                setToDate(e.target.value)
              }
            />
          </div>

        </div>

        {/* ACTION BUTTONS */}

        <div className="report-actions">

          <button
            onClick={handleSearch}
            disabled={loading || dropdownLoading}
          >
            {loading ? "Searching..." : "Search"}
          </button>

          <button
            onClick={handlePrint}
            disabled={!reportData.length || loading}
          >
            Print
          </button>

        </div>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <p className="report-error">
          {error}
        </p>
      )}

      {/* REPORT RESULTS */}

      <div className="report-results">

        <h3>
          {reportType === "billing"
            ? "Billing Report"
            : "General Expenses Report"}
        </h3>

        <p>
          Records found: {reportData.length}
        </p>

        {loading ? (
          <p>Loading report...</p>
        ) : reportData.length === 0 ? (
          <p>No records found. Select filters and click Search.</p>
        ) : (

          <div className="report-table-wrapper">

            <table className="report-table">

              <thead>

                {reportType === "billing" ? (

                  <tr>
                    <th>Bill Number</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Subtotal</th>
                    <th>Extra Charges</th>
                    <th>GST</th>
                    <th>Grand Total</th>
                  </tr>

                ) : (

                  <tr>
                    <th>Voucher Number</th>
                    <th>Date</th>
                    <th>Expense Name</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>TDS</th>
                    <th>Net Amount</th>
                  </tr>

                )}

              </thead>

              <tbody>

                {reportData.map((item, index) => (

                  reportType === "billing" ? (

                    <tr key={item.bill_id || item.id || index}>

                      <td>
                        {item.bill_number || "-"}
                      </td>

                      <td>
                        {formatDate(
                          item.bill_date || item.created_at
                        )}
                      </td>

                      <td>
                        {item.customer?.customer_name ||
                          item.customer?.name ||
                          item.customer_name ||
                          "-"}
                      </td>

                      <td>
                        {formatAmount(item.subtotal)}
                      </td>

                      <td>
                        {formatAmount(item.extra_charges)}
                      </td>

                      <td>
                        {formatAmount(
                          item.total_gst || item.gst_amount
                        )}
                      </td>

                      <td>
                        {formatAmount(item.grand_total)}
                      </td>

                    </tr>

                  ) : (

                    <tr key={item.expense_id || index}>

                      <td>
                        {item.voucher_no || "-"}
                      </td>

                      <td>
                        {formatDate(item.expense_date)}
                      </td>

                      <td>
                        {item.expense_name || "-"}
                      </td>

                      <td>
                        {item.category?.category_name || "-"}
                      </td>

                      <td>
                        {item.expense_type || "-"}
                      </td>

                      <td>
                        {formatAmount(item.amount)}
                      </td>

                      <td>
                        {formatAmount(item.tds_amount)}
                      </td>

                      <td>
                        {formatAmount(item.net_amount)}
                      </td>

                    </tr>

                  )

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Reports;
