
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import "./MetaData.css";

const initialForm = {
  name: "",
  type: "DIRECT",
  description: "",
};

function MetaData() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingStatusId, setChangingStatusId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Handle JSON responses from the backend.
  async function readResponse(response) {
    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
      throw new Error(
        result.error ||
          result.message ||
          "Something went wrong. Please try again."
      );
    }

    return result;
  }

  // Load categories from the Node.js backend / MySQL.
  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api("/api/expenses/categories");
      const result = await readResponse(response);

      const rows = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.categories)
          ? result.categories
          : [];

      setCategories(rows);
    } catch (err) {
      setError(err.message || "Failed to load expense categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Reset the add/edit form.
  function resetForm() {
    setForm({ ...initialForm });
    setEditingId(null);
  }

  // Update form fields.
  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Add a new category or update an existing category.
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanName = form.name.trim();
    const cleanDescription = form.description.trim();

    if (!cleanName) {
      setError("Please enter a category name.");
      return;
    }

    if (!["DIRECT", "INDIRECT"].includes(form.type)) {
      setError("Please select a valid expense type.");
      return;
    }

    // Check duplicates in the categories already loaded.
    const duplicate = categories.some((category) => {
      const existingName = (
        category.category_name ?? category.name ?? ""
      ).trim();

      const existingId = category.category_id ?? category.id;

      return (
        existingName.toLowerCase() === cleanName.toLowerCase() &&
        String(existingId) !== String(editingId)
      );
    });

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    // These keys match the expense_category database model.
    const payload = {
      category_name: cleanName,
      category_type: form.type,
      description: cleanDescription || null,
    };

    setSaving(true);

    try {
      const isEditing = editingId !== null;

      const endpoint = isEditing
        ? `/api/expenses/categories/${editingId}`
        : "/api/expenses/categories";

      const response = await api(endpoint, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      await readResponse(response);

      resetForm();

      setSuccess(
        isEditing
          ? "Expense category updated successfully."
          : "Expense category added successfully."
      );

      // Reload from the database so the UI shows saved data.
      await loadCategories();
    } catch (err) {
      setError(err.message || "Failed to save expense category.");
    } finally {
      setSaving(false);
    }
  }

  // Load a category into the form for editing.
  function editCategory(category) {
    const id = category.category_id ?? category.id;

    setEditingId(id);
    setError("");
    setSuccess("");

    setForm({
      name: category.category_name ?? category.name ?? "",
      type: category.category_type ?? category.type ?? "DIRECT",
      description: category.description ?? "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Change category status through the backend.
  async function toggleStatus(category) {
    const id = category.category_id ?? category.id;
    const currentStatus = category.status ?? "ACTIVE";

    const newStatus =
      currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const categoryName =
      category.category_name ?? category.name ?? "this category";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "ACTIVE" ? "activate" : "deactivate"
      } "${categoryName}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setChangingStatusId(id);

    try {
      const response = await api(
        `/api/expenses/categories/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: newStatus }),
        }
      );

      await readResponse(response);

      setSuccess(
        `Category ${newStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`
      );

      // Refresh the latest status from MySQL.
      await loadCategories();

      // Clear an edit form if its category has been deactivated.
      if (String(editingId) === String(id) && newStatus === "INACTIVE") {
        resetForm();
      }
    } catch (err) {
      setError(err.message || "Failed to change category status.");
    } finally {
      setChangingStatusId(null);
    }
  }

  // Search and filter categories.
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const name = category.category_name ?? category.name ?? "";
      const type = category.category_type ?? category.type ?? "";
      const description = category.description ?? "";
      const status = category.status ?? "ACTIVE";

      const searchableText = [
        name,
        description,
        type,
        status,
      ]
        .join(" ")
        .toLowerCase();

      return (
        searchableText.includes(query) &&
        (filterType === "ALL" || type === filterType)
      );
    });
  }, [categories, search, filterType]);

  const activeCount = categories.filter(
    (category) => (category.status ?? "ACTIVE") === "ACTIVE"
  ).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <div className="metadata-page">
      <header>
        <h1>Expense Categories</h1>
        <p>Manage Direct and Indirect vehicle expense categories.</p>
      </header>

      {/* Error and success messages */}
      {error && (
        <div className="metadata-alert metadata-alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="metadata-alert metadata-alert-success" role="status">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            ×
          </button>
        </div>
      )}

      {/* Add / Edit Category */}
      <section className="metadata-card">
        <div className="metadata-section-heading">
          <div>
            <h2>
              {editingId !== null ? "Edit Category" : "Add Category"}
            </h2>
            <p>Create categories for use in General Expenses.</p>
          </div>

          {editingId !== null && (
            <button
              type="button"
              className="metadata-action-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form className="metadata-form" onSubmit={handleSubmit}>
          <div className="metadata-field">
            <label htmlFor="expense-name">Name *</label>
            <input
              id="expense-name"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Enter expense name"
              maxLength={150}
              required
            />
          </div>

          <div className="metadata-field">
            <label htmlFor="expense-type">Expense Type *</label>
            <select
              id="expense-type"
              name="type"
              value={form.type}
              onChange={updateField}
              required
            >
              <option value="DIRECT">Direct Expenses</option>
              <option value="INDIRECT">Indirect Expenses</option>
            </select>
          </div>

          <div className="metadata-field metadata-description-field">
            <label htmlFor="expense-description">Description</label>
            <input
              id="expense-description"
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Optional description"
            />
          </div>

          <div className="metadata-form-actions">
            <button
              type="submit"
              className="metadata-primary-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Category"
                  : "Save Category"}
            </button>
          </div>
        </form>
      </section>

      {/* Category List */}
      <section className="metadata-card">
        <div className="metadata-list-header">
          <div>
            <h2>Category List</h2>
            <p>
              {categories.length} total · {activeCount} active ·{" "}
              {inactiveCount} inactive
            </p>
          </div>

          <div className="metadata-list-filters">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
            />

            <select
              value={filterType}
              onChange={(event) => setFilterType(event.target.value)}
              aria-label="Filter expense type"
            >
              <option value="ALL">All Types</option>
              <option value="DIRECT">Direct</option>
              <option value="INDIRECT">Indirect</option>
            </select>

            <button
              type="button"
              className="metadata-action-btn"
              onClick={loadCategories}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="metadata-table-wrapper">
          <table className="metadata-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Name</th>
                <th>Expense Type</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="metadata-empty">
                    Loading expense categories...
                  </td>
                </tr>
              ) : filteredCategories.length > 0 ? (
                filteredCategories.map((category, index) => {
                  const id = category.category_id ?? category.id;
                  const name =
                    category.category_name ?? category.name ?? "";
                  const type =
                    category.category_type ?? category.type ?? "DIRECT";
                  const status = category.status ?? "ACTIVE";

                  return (
                    <tr key={id}>
                      <td>{index + 1}</td>

                      <td>{name}</td>

                      <td>
                        <span
                          className={`metadata-type ${type.toLowerCase()}`}
                        >
                          {type === "DIRECT" ? "Direct" : "Indirect"}
                        </span>
                      </td>

                      <td>{category.description || "—"}</td>

                      <td>
                        <span
                          className={`metadata-status ${status.toLowerCase()}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="metadata-actions">
                          <button
                            type="button"
                            className="metadata-action-btn"
                            onClick={() => editCategory(category)}
                            disabled={
                              saving ||
                              changingStatusId !== null ||
                              status !== "ACTIVE"
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="metadata-action-btn"
                            onClick={() => toggleStatus(category)}
                            disabled={
                              changingStatusId !== null || saving
                            }
                          >
                            {changingStatusId === id
                              ? "Updating..."
                              : status === "ACTIVE"
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="metadata-empty">
                    {categories.length === 0
                      ? "No categories available. Add your first category above."
                      : "No categories match your search or filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="metadata-table-footer">
          Showing {filteredCategories.length} of {categories.length} categories
        </div>
      </section>
    </div>
  );
}

export default MetaData;
