import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFeedback } from "../../components/Feedback";
import { api } from "../../api/client";
import "./ManageRole.css";

function ManageRole() {
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const { id } = useParams();

  const [roleCode, setRoleCode] = useState("");
  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Active");
  const [landingPage, setLandingPage] = useState("");
  
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (id) {
      api(`/api/roles/${id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.role) {
            const r = data.role;
            setRoleCode(r.role_code || "");
            setRoleName(r.role_name || "");
            setDescription(r.description || "");
            setStatus(r.status || "Active");
            setLandingPage(r.landing_page || "");
            setUsername(r.username || "");
            setEmail(r.email || "");
          }
        })
        .catch((err) => console.error("Error fetching role for edit:", err));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      role_code: roleCode,
      role_name: roleName,
      description,
      status,
      landing_page: landingPage,
      username,
      email,
      password,
    };

    try {
      const url = id
        ? `/api/roles/${id}`
        : "/api/roles-with-user";

      const method = id ? "PUT" : "POST";

      const response = await api(url, {
        method,
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(id ? "Role updated successfully!" : "Role created successfully!");
        navigate("/roles");
      } else {
        toast.error("Operation failed: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error saving role:", error);
      toast.error("Server connection error.");
    }
  };

  return (
    <div className="manage-role-page">
      <div className="manage-role-card">
        <h1>{id ? "Edit Role & User Login" : "Create Role & User Login"}</h1>

        <form onSubmit={handleSubmit}>
          <h3>Role Details</h3>
          
          <div className="input-group">
            <label>Role Code *</label>
            <input
              type="text"
              placeholder="e.g. cashier"
              value={roleCode}
              onChange={(e) => setRoleCode(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Role Name *</label>
            <input
              type="text"
              placeholder="e.g. Cashier User"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Description</label>
            <textarea
              placeholder="Enter role description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="input-group">
            <label>Default Landing Page</label>
            <select
              value={landingPage}
              onChange={(e) => setLandingPage(e.target.value)}
            >
              <option value="">Select Page</option>
              <option value="/dashboard">Dashboard</option>
              <option value="/billing">Billing</option>
              <option value="/products">Products</option>
              <option value="/roles">Roles</option>
            </select>
          </div>

          <h3>User Login Credentials</h3>
          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Password {id && "(Leave blank to keep existing)"}</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-back"
              onClick={() => navigate("/roles")}
            >
              ← Back
            </button>
            <button type="submit" className="btn-save">
              {id ? "Update Role" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ManageRole;