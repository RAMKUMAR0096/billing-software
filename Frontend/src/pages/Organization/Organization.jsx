import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Organization.css";

function Organization({ organizations }) {

  const navigate = useNavigate();

  const [status, setStatus] = useState("Active");

  const [search, setSearch] = useState("");


  // Search + Status Filter

  const filteredOrganizations = organizations.filter((org) => {

    const matchesSearch =
      org.code
        .toLowerCase()
        .includes(search.toLowerCase()) ||

      org.name
        .toLowerCase()
        .includes(search.toLowerCase());


    const matchesStatus =
      status === "All" ||
      org.status === status;


    return (
      matchesSearch &&
      matchesStatus
    );

  });


  return (

    <div className="organization-page">


      {/* Header */}

      <div className="organization-header">

        <h1>Organizations</h1>


        <div className="organization-filters">


          {/* Status */}

          <div className="status-filter">

            <label>Status</label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >

              <option value="All">
                All
              </option>

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>

            </select>

          </div>


          {/* Search */}

          <input
            type="text"
            placeholder="Code/Name"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />


          {/* Add */}

          <button
            className="add-button"
            onClick={() =>
              navigate("/organization/manage")
            }
          >
            +
          </button>

        </div>

      </div>


      {/* Table */}

      <div className="organization-table-container">

        <table className="organization-table">


          <thead>

            <tr>

              <th>
                Code
              </th>

              <th>
                Organization Name
              </th>

              <th>
                Address
              </th>

              <th>
                City
              </th>

              <th>
                Country
              </th>

              <th>
                Status
              </th>

              <th>
                Actions
              </th>

            </tr>

          </thead>


          <tbody>


            {filteredOrganizations.length === 0 ? (

              <tr>

                <td
                  colSpan="7"
                  style={{
                    textAlign: "center",
                    padding: "30px"
                  }}
                >
                  No organizations found
                </td>

              </tr>

            ) : (

              filteredOrganizations.map((org) => (

                <tr key={org.id}>


                  <td>
                    {org.code}
                  </td>


                  <td>
                    {org.name}
                  </td>


                  <td>
                    {org.address || "-"}
                  </td>


                  <td>
                    {org.city || "-"}
                  </td>


                  <td>
                    {org.country || "-"}
                  </td>


                  <td>
                    {org.status}
                  </td>


                  <td>

                    <button
                      className="edit-button"
                      onClick={() =>
                        navigate(
                          `/organization/manage/${org.id}`
                        )
                      }
                    >
                      ✎
                    </button>

                  </td>


                </tr>

              ))

            )}


          </tbody>

        </table>

      </div>

    </div>

  );

}

export default Organization;