import { useState } from "react";
import "./Company.css";

function Company() {
  const [companies, setCompanies] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    code: "",
    name: "",
    email: "",
    phone: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setCompanies([
      ...companies,
      {
        id: Date.now(),
        ...form,
      },
    ]);

    setForm({
      code: "",
      name: "",
      email: "",
      phone: "",
    });

    setShowForm(false);
  };

  return (
    <div className="company-page">

      <div className="company-header">
        <h1>Company</h1>

        <button onClick={() => setShowForm(true)}>
          Add Company
        </button>
      </div>

      {showForm && (
        <div className="company-form">

          <h2>Add Company</h2>

          <form onSubmit={handleSubmit}>

            <div className="form-field">
              <label>Company Code</label>

              <input
                type="text"
                name="code"
                value={form.code}
                onChange={handleChange}
                required
              />
            </div>


            <div className="form-field">
              <label>Company Name</label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>


            <div className="form-field">
              <label>Email</label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>


            <div className="form-field">
              <label>Phone</label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>


            <div className="form-buttons">

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit">
                Save
              </button>

            </div>

          </form>

        </div>
      )}

      <table className="company-table">

        <thead>
          <tr>
            <th>Code</th>
            <th>Company Name</th>
            <th>Email</th>
            <th>Phone</th>
          </tr>
        </thead>

        <tbody>

          {companies.length === 0 ? (

            <tr>
              <td colSpan="4">
                No companies found
              </td>
            </tr>

          ) : (

            companies.map((company) => (
              <tr key={company.id}>
                <td>{company.code}</td>
                <td>{company.name}</td>
                <td>{company.email}</td>
                <td>{company.phone}</td>
              </tr>
            ))

          )}

        </tbody>

      </table>

    </div>
  );
}

export default Company;