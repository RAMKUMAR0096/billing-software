import { useNavigate,useParams} from "react-router-dom";
import { useEffect, useState } from "react";
import "./ManageOrganization.css";
function ManageOrganization({
  organizations,
  setOrganizations
}) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({

    code: "",

    organizationName: "",

    address1: "",

    address2: "",

    area: "",

    country: "",

    state: "",

    city: "",

    postCode: "",

    isActive: true,

    logo: null

  });


  // If editing existing organization

  useEffect(() => {

    if (id) {

      const organization =
        organizations.find(
          (org) =>
            String(org.id) === String(id)
        );


      if (organization) {

        setFormData({

          code:
            organization.code || "",

          organizationName:
            organization.name || "",

          address1:
            organization.address || "",

          address2:
            organization.address2 || "",

          area:
            organization.area || "",

          country:
            organization.country || "",

          state:
            organization.state || "",

          city:
            organization.city || "",

          postCode:
            organization.postCode || "",

          isActive:
            organization.status === "Active",

          logo: null

        });

      }

    }

  }, [id, organizations]);


  // Handle input changes

  const handleChange = (e) => {

    const {
      name,
      value,
      type,
      checked,
      files
    } = e.target;


    setFormData({

      ...formData,

      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files[0]
          : value

    });

  };


  // Save organization

  const handleSave = () => {

    const organizationData = {

      code:
        formData.code,

      name:
        formData.organizationName,

      address:
        formData.address1,

      address2:
        formData.address2,

      area:
        formData.area,

      country:
        formData.country,

      state:
        formData.state,

      city:
        formData.city,

      postCode:
        formData.postCode,

      status:
        formData.isActive
          ? "Active"
          : "Inactive"

    };


    // EDIT

    if (id) {

      const updatedOrganizations =
        organizations.map((org) => {

          if (
            String(org.id) === String(id)
          ) {

            return {
              ...org,
              ...organizationData
            };

          }

          return org;

        });


      setOrganizations(
        updatedOrganizations
      );

    }


    // ADD

    else {

      const newOrganization = {

        id: Date.now(),

        ...organizationData

      };


      setOrganizations([

        ...organizations,

        newOrganization

      ]);

    }
    // Go back to organization table
    navigate("/organization");

  };


  // Approve

  const handleApprove = () => {

    handleSave();

  };


  return (

    <div className="manage-organization">


      {/* Header */}

      <div className="manage-header">

        <h1>

          {id
            ? "Edit Organization"
            : "Manage Organization"}

        </h1>


        <button className="top-add-button">

          +

        </button>

      </div>


      {/* Form */}

      <div className="organization-form">


        {/* Code */}

        <div className="form-group">

          <label>
            Code
          </label>

          <input
            type="text"
            name="code"
            value={formData.code}
            onChange={handleChange}
          />

        </div>


        {/* Organization Name */}

        <div className="form-group">

          <label>
            Organization Name
          </label>

          <input
            type="text"
            name="organizationName"
            value={
              formData.organizationName
            }
            onChange={handleChange}
          />

        </div>


        {/* Address 1 */}

        <div className="form-group">

          <label>
            Address 1
          </label>

          <input
            type="text"
            name="address1"
            placeholder="Address"
            value={formData.address1}
            onChange={handleChange}
          />

        </div>


        {/* Address 2 */}

        <div className="form-group">

          <label>
            Address 2
          </label>

          <input
            type="text"
            name="address2"
            placeholder="Address"
            value={formData.address2}
            onChange={handleChange}
          />

        </div>


        {/* Area */}

        <div className="form-group">

          <label>
            Area
          </label>

          <input
            type="text"
            name="area"
            value={formData.area}
            onChange={handleChange}
          />

        </div>


        {/* Country */}

        <div className="form-group">

          <label>
            Country
          </label>

          <select
            name="country"
            value={formData.country}
            onChange={handleChange}
          >

            <option value="">
              Select Country
            </option>

            <option value="India">
              India
            </option>

            <option value="Sri Lanka">
              Sri Lanka
            </option>

          </select>

        </div>


        {/* State */}

        <div className="form-group">

          <label>
            State
          </label>

          <select
            name="state"
            value={formData.state}
            onChange={handleChange}
          >

            <option value="">
              Select State
            </option>

            <option value="Tamil Nadu">
              Tamil Nadu
            </option>

            <option value="Kerala">
              Kerala
            </option>

            <option value="Karnataka">
              Karnataka
            </option>

          </select>

        </div>


        {/* City */}

        <div className="form-group">

          <label>
            City
          </label>

          <select
            name="city"
            value={formData.city}
            onChange={handleChange}
          >

            <option value="">
              Select City
            </option>

            <option value="Chennai">
              Chennai
            </option>

            <option value="Coimbatore">
              Coimbatore
            </option>

            <option value="Bangalore">
              Bangalore
            </option>

          </select>

        </div>


        {/* Post Code */}

        <div className="form-group">

          <label>
            Post Code
          </label>

          <select
            name="postCode"
            value={formData.postCode}
            onChange={handleChange}
          >

            <option value="">
              Select Post Code
            </option>

            <option value="641001">
              641001
            </option>

            <option value="600001">
              600001
            </option>

          </select>

        </div>


        {/* Active */}

        <div className="form-group checkbox-group">

          <label>
            Is Active
          </label>

          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
          />

        </div>


        {/* Logo */}

        <div className="form-group">

          <label>
            Logo
          </label>

          <input
            type="file"
            name="logo"
            onChange={handleChange}
          />

        </div>


      </div>


      {/* Footer */}

      <div className="form-footer">


        {/* Back */}

        <button
          className="back-button"
          onClick={() =>
            navigate("/organization")
          }
        >

          ← Back

        </button>


        {/* Right buttons */}

        <div className="right-buttons">


          <button
            className="save-button"
            onClick={handleSave}
          >

            Save

          </button>


          <button
            className="approve-button"
            onClick={handleApprove}
          >

            Approve

          </button>


        </div>


      </div>


    </div>

  );

}


export default ManageOrganization;