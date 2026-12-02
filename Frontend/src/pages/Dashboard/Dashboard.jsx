import { useEffect, useState } from "react";
import { api } from "../../api/client";
import "./Dashboard.css";

const DEFAULT_SUMMARY = {
  counts: {
    companies: 0,
    roles: 0,
    users: 0,
    settings: "Active",
  },
  revenue: {
    billAmount: 0,
    expenses: 0,
    profit: 0,
  },
};

function formatAmount(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function Dashboard() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [summary, setSummary] = useState(DEFAULT_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (fromDate && toDate && fromDate > toDate) {
      return undefined;
    }

    let cancelled = false;

    async function fetchDashboard() {
      try {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);

        const query = params.toString();
        const response = await api(`/api/dashboard${query ? `?${query}` : ""}`);
        const result = await response.json().catch(() => ({}));

        if (cancelled) return;

        if (!response.ok || result.success === false) {
          throw new Error(
            result.error || result.message || "Failed to load dashboard details."
          );
        }

        if (result.data) {
          setSummary({
            counts: {
              ...DEFAULT_SUMMARY.counts,
              ...(result.data.counts || {}),
            },
            revenue: {
              ...DEFAULT_SUMMARY.revenue,
              ...(result.data.revenue || {}),
            },
          });
        }
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load dashboard details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, [fromDate, toDate]);

  function updateDateRange(nextFrom, nextTo) {
    setFromDate(nextFrom);
    setToDate(nextTo);

    if (nextFrom && nextTo && nextFrom > nextTo) {
      setError("From Date cannot be after To Date.");
      setLoading(false);
      return;
    }

    setError("");
    setLoading(true);
  }

  function handleReset() {
    updateDateRange("", "");
  }

  const { counts, revenue } = summary;

  return (
    <div className="dashboard-page">
      <h1>Dashboard</h1>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Companies</h3>
          <p>{counts.companies}</p>
        </div>

        <div className="dashboard-card">
          <h3>Roles</h3>
          <p>{counts.roles}</p>
        </div>

        <div className="dashboard-card">
          <h3>Users</h3>
          <p>{counts.users}</p>
        </div>

        <div className="dashboard-card">
          <h3>Settings</h3>
          <p>{counts.settings}</p>
        </div>
      </div>

      <section className="dashboard-revenue-section">
        <div className="dashboard-date-filters">
          <div className="dashboard-date-field">
            <label htmlFor="dashboard-from-date">From Date :</label>
            <input
              id="dashboard-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => updateDateRange(e.target.value, toDate)}
            />
          </div>

          <div className="dashboard-date-field">
            <label htmlFor="dashboard-to-date">To Date :</label>
            <input
              id="dashboard-to-date"
              type="date"
              value={toDate}
              onChange={(e) => updateDateRange(fromDate, e.target.value)}
            />
          </div>

          {(fromDate || toDate) && (
            <button
              type="button"
              className="dashboard-reset-btn"
              onClick={handleReset}
              disabled={loading}
            >
              Reset
            </button>
          )}
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        <div className="dashboard-revenue-table-wrap">
          <table className="dashboard-revenue-table">
            <thead>
              <tr>
                <th>Revenue</th>
                <th className="amount-col">
                  {loading ? "Loading..." : "Amount (₹)"}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bill amount</td>
                <td className="amount-col">{formatAmount(revenue.billAmount)}</td>
              </tr>
              <tr>
                <td>Expenses</td>
                <td className="amount-col">{formatAmount(revenue.expenses)}</td>
              </tr>
              <tr className="dashboard-profit-row">
                <td>Profit</td>
                <td
                  className={`amount-col ${
                    revenue.profit < 0 ? "profit-negative" : "profit-positive"
                  }`}
                >
                  {formatAmount(revenue.profit)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
