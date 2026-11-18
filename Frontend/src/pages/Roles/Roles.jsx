import {useState,useEffect} from "react";
import {useNavigate} from "react-router-dom";
import RoleControl from "./RoleControl";
import { api } from "../../api/client";
import "./Roles.css";

function Roles() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [status, setStatus] = useState("Active");
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // =========================
  // FETCH ROLES FROM BACKEND
  // =========================
  const fetchRoles = async () => {
    try {
      const res = await api("/api/roles");
      const data = await res.json();
      if (data.success) {
        const formattedRoles = data.roles.map(r => ({
          ...r,
          code: r.role_code || r.code,
          name: r.role_name || r.name,
          isActive: (r.status === "Active" || r.isActive) ?? true,
          permissions: r.permissions || []
        }));
        setRoles(formattedRoles);
        
        // If the modal is open, keep selectedRole updated with latest fetched data
        if (selectedRole) {
          const updatedCurrentRole = formattedRoles.find(
            r => r.role_id === selectedRole.role_id
          );
          if (updatedCurrentRole) {
            setSelectedRole(updatedCurrentRole);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleOpenControl = (role) => {
    setSelectedRole(role);
    setIsModalOpen(true);
  };

  const handleCloseControl = () => {
    setIsModalOpen(false);
    setSelectedRole(null);
    fetchRoles();
  };

  // SEARCH + STATUS FILTER
  const filteredRoles = roles.filter((role) => {
    const roleCode = role.code || "";
    const roleName = role.name || "";

    const matchesSearch =
      roleCode.toLowerCase().includes(search.toLowerCase()) ||
      roleName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      status === "All" ||
      (status === "Active" && role.isActive) ||
      (status === "Inactive" && !role.isActive);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="roles-page">
      {/* HEADER */}
      <div className="roles-header">
        <h1>Roles</h1>

        <div className="roles-filters">
          {/* STATUS */}
          <div className="status-filter">
            <label>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="All">All</option>
            </select>
          </div>

          {/* SEARCH */}
          <input
            type="text"
            placeholder="Code/Name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* ADD */}
          <button
            className="add-role-button"
            onClick={() => navigate("/roles/manage")}
          >
            +
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="roles-table-container">
        <table className="roles-table">
          <thead>
            <tr>
              <th>Role Code</th>
              <th>Role Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRoles.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  style={{
                    textAlign: "center",
                    padding: "30px"
                  }}
                >
                  No roles found
                </td>
              </tr>
            ) : (
              filteredRoles.map((role) => (
                <tr key={role.role_id || role.code}>
                  <td>{role.code}</td>
                  <td>{role.name}</td>
                  <td>
                    {role.isActive ? "Active" : "Inactive"}
                  </td>

                  <td className="role-actions">
                    {/* EDIT */}
                    <button
                      className="edit-role-button"
                      onClick={() => navigate(`/roles/manage/${role.role_id}`)}
                    >
                      Edit
                    </button>

                    {/* ROLE CONTROL */}
                    <button
                      className="control-role-button"
                      onClick={() => handleOpenControl(role)}
                    >
                      Role Control
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ROLE CONTROL POPUP */}
      {isModalOpen && selectedRole && (
        <RoleControl
          role={selectedRole}
          onClose={handleCloseControl}
          refreshRoles={fetchRoles}
        />
      )}
    </div>
  );
}

export default Roles;