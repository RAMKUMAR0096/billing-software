import { useState, useEffect } from "react";
import { useFeedback } from "../../components/Feedback";
import { api } from "../../api/client";
import "./RoleControl.css";

function RoleControl({ role, onClose, refreshRoles }) {
  const { toast } = useFeedback();
  const menuGroups = [
    {
      name: "System Settings",
      items: [
        "Organization",
        "Company",
        "Roles",
        "Meta Data",
        "Reference Number",
      ],
    },
    {
      name: "General",
      items: [
        "Dashboard",
        "Settings",
      ],
    },
  ];

  const [access, setAccess] = useState({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    const initialAccess = {};

    menuGroups.forEach((group) => {
      const groupActive = role?.permissions?.some(
        (p) => p === `${group.name}:${group.name}` || p === group.name || p.startsWith(`${group.name}:`)
      ) ?? false;
      initialAccess[group.name] = groupActive;

      group.items.forEach((item) => {
        const itemActive = role?.permissions?.includes(`${group.name}:${item}`) ?? false;
        initialAccess[item] = itemActive;
      });
    });

    setAccess(initialAccess);
  }, [role]);

  const toggleAccess = (name) => {
    setAccess((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const toggleGroup = (group) => {
    const newValue = !access[group.name];

    setAccess((previous) => {
      const updated = {
        ...previous,
        [group.name]: newValue,
      };

      group.items.forEach((item) => {
        updated[item] = newValue;
      });

      return updated;
    });
  };

  const handleSave = async () => {
    const permissionsArray = [];

    menuGroups.forEach((group) => {
      if (access[group.name]) {
        permissionsArray.push({ module_name: group.name, menu_item: group.name });
      }
      group.items.forEach((item) => {
        if (access[item]) {
          permissionsArray.push({ module_name: group.name, menu_item: item });
        }
      });
    });

    try {
      const roleId = role?.role_id || role?.id;
      const res = await api(`/api/roles/${roleId}/permissions`, {
        method: "POST",
        body: JSON.stringify({ permissions: permissionsArray }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Role Control Map saved successfully!");
        if (refreshRoles) refreshRoles();
        onClose();
      } else {
        toast.error("Failed to save permissions: " + data.error);
      }
    } catch (err) {
      console.error("Error saving role control map:", err);
      toast.error("Server connection error.");
    }
  };

  const filteredGroups = menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter(
      (group) =>
        group.name.toLowerCase().includes(search.toLowerCase()) ||
        group.items.length > 0
    );

  return (
    <div className="role-control-overlay" onClick={onClose}>
      <div className="role-control-map" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="role-control-top">
          <h1>Role Control Map</h1>
          <button 
            type="button" 
            className="role-close-x" 
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            X
          </button>
        </div>

        {/* Search Bar */}
        <div className="role-control-search">
          <input
            type="text"
            placeholder="Search Your Menu Here..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Role */}
        <div className="role-name">
          {role?.role_name || role?.name || role?.role_code || "Administrator"}
        </div>

        {/* Menu Groups */}
        <div className="role-groups">
          {filteredGroups.map((group) => (
            <div className="role-group" key={group.name}>
              {/* Group Header */}
              <div className="role-group-header">
                <button
                  type="button"
                  className="collapse-button"
                  onClick={() => toggleGroup(group)}
                >
                  {access[group.name] ? "(-)" : "(+)"}
                </button>

                <button
                  type="button"
                  className={`access-dot ${
                    access[group.name] ? "enabled" : ""
                  }`}
                  onClick={() => toggleGroup(group)}
                />

                <h2>{group.name}</h2>
              </div>

              {/* Children */}
              {access[group.name] && (
                <div className="role-group-items">
                  {group.items.map((item) => (
                    <div className="role-menu-item" key={item}>
                      <button
                        type="button"
                        className={`menu-access-dot ${
                          access[item] ? "enabled" : ""
                        }`}
                        onClick={() => toggleAccess(item)}
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="role-control-footer">
          <button
            type="button"
            className="role-control-cancel"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="role-control-save"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default RoleControl;