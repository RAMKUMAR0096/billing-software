import { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFeedback } from "../../components/Feedback";
import Select from "react-select";
import { api } from "../../api/client";
import "./Customers.css";

function Customer({ customers, setCustomers }) {
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const [companyList, setCompanyList] = useState([]);
const [savedCustomers, setSavedCustomers] = useState([]);
const [form, setForm] = useState({
  type: "",
  code: "",
  companyName: "",
  selectedCompanyName: "",
  contactPerson: "",
  mobile: "",
  phone: "",
  email: "",
  country: "",
  state: "",
  city: "",
  address1: "",
  address2: "",
  bankName: "",
  bankAccount: "",
  ifscCode: "",
  subType: "",
  serviceStartDate: "",
  isActive: true,
});

useEffect(() => {
  const loadSavedCustomers = async () => {
    try {
      const response = await api("/api/customers");

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setSavedCustomers(data.customers || []);
      }
    } catch (error) {
      console.error("Error loading saved customers:", error);
    }
  };

  loadSavedCustomers();
}, []);

  useEffect(() => {
    const loadCompanies = async () => {
        try {
            const response = await api("/api/company-master");
            const data = await response.json();

            if (data.success) {
                setCompanyList(data.companies || []);
            }
        } catch (error) {
            console.error("Error loading companies:", error);
        }
    };

    loadCompanies();
}, []);


useEffect(() => {
  const loadCustomerCode = async () => {
    try {
      const response = await api("/api/customers/next-code");

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setForm((prev) => ({
          ...prev,
          code: data.customer_code,
        }));
      }
    } catch (error) {
      console.error("Error generating customer code:", error);
    }
  };

  loadCustomerCode();
}, []);


  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleToggle = (name) => {
    setForm((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: files[0] || null,
    }));
  };

 

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (!form.type) {
      toast.error("Please select a type");
      return;
    }

    if (!form.mobile.trim()) {
      toast.error("Please enter mobile number");
      return;
    }

    const isExistingCustomer = !!form.selectedCompanyName;

    const customerName = isExistingCustomer
      ? form.selectedCompanyName
      : form.companyName.trim();

    const payload = {
      code: form.code,
      customer_name: customerName,
      company_name: isExistingCustomer
        ? form.selectedCompanyName
        : "",
      contactPerson: form.contactPerson,
      mobile: form.mobile,
      phone: form.phone,
      email: form.email,
      country: form.country,
      state: form.state,
      city: form.city,
      address1: form.address1,
      address2: form.address2,
      bankName: form.bankName,
      bankAccount: form.bankAccount,
      ifscCode: form.ifscCode,
      type: form.type,
      subType: form.subType,
      serviceStartDate: form.serviceStartDate,
      isActive: form.isActive,
    };

    const response = await api("/api/customers", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      toast.error(data.message || data.error || "Failed to save customer");
      return;
    }

    toast.success("Customer saved successfully!");

    const customersResponse = await api("/api/customers");
    const customersData = await customersResponse.json();

    if (customersResponse.ok && customersData.success) {
      setSavedCustomers(customersData.customers || []);
    }

    navigate("/customers");

  } catch (error) {
    console.error("Customer save error:", error);
    toast.error("Could not connect to the backend server.");
  }
};



  return (
    <div className="customer-page">
     <div className="breadcrumb">
          Customer<span>›</span>Customer Adding
        </div>

      <div className="form-section">
        <h1>Customer Details</h1>
      </div>

      <form onSubmit={handleSubmit}>

        {/* ================= BASIC DETAILS ================= */}

        <div className="customer-grid">

          <div className="form-group">
            <label>Type<span>*</span></label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              required
            >
              <option value="">Select Type</option>
              <option value="Customer">Customer</option>
              <option value="Supplier">Supplier</option>
              <option value="Dealer">Dealer</option>
            </select>
          </div>

          <div className="form-group">
  <label>Customer Code</label>
  <input
    type="text"
    name="code"
    value={form.code}
    onChange={handleChange}
    placeholder="Enter customer code"
  />
</div>

<div className="form-group">
  <label>Company Name</label>
  <input
  type="text"
  name="companyName"
  value={form.companyName ?? ""}
  onChange={handleChange}
  placeholder="Enter new customer name"
/>
</div>



<div className="form-group">
  <label>Select Existing Company</label>

  <Select
    name="selectedCompanyName"
    value={
      [
        ...companyList.map((company) => ({
          value: company.company_name,
          label: company.company_name,
        })),
        ...savedCustomers.map((customer) => ({
          value: customer.company_name || customer.customer_name,
          label: customer.company_name || customer.customer_name,
        })),
      ]
        .filter((option) => option.value)
        .find(
          (option) => option.value === form.selectedCompanyName
        ) || null
    }
    onChange={(selectedOption) =>
  setForm((prev) => ({
    ...prev,
    selectedCompanyName: selectedOption?.value || "",
    companyName: "",
  }))
}
    options={[
      ...companyList.map((company) => ({
        value: company.company_name,
        label: company.company_name,
      })),
      ...savedCustomers.map((customer) => ({
        value: customer.company_name || customer.customer_name,
        label: customer.company_name || customer.customer_name,
      })),
    ].filter(
      (option, index, options) =>
        option.value &&
        options.findIndex(
          (item) =>
            item.value.toLowerCase() === option.value.toLowerCase()
        ) === index
    )}
    placeholder="Search Company..."
    isClearable
    isSearchable
  />
</div>

          <div className="form-group">
            <label>Mobile #<span>*</span></label>
            <input
              type="text"
              name="mobile"
              value={form.mobile}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone #</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email Id</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Country</label>
            <select
              name="country"
              value={form.country}
              onChange={handleChange}
            >
              <option value="">Select Country</option>
              <option value="India">India</option>
              <option value="USA">USA</option>
              <option value="UK">UK</option>
            </select>
          </div>

          <div className="form-group">
            <label>Province/State</label>
            <select
              name="state"
              value={form.state}
              onChange={handleChange}
            >
              <option value="">Select State</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Kerala">Kerala</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Telangana">Telangana</option>
            </select>
          </div>

          <div className="form-group">
            <label>City</label>
            <select
              name="city"
              value={form.city}
              onChange={handleChange}
            >
              <option value="">Select City</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Chennai">Chennai</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Pune">Pune</option>
            </select>
          </div>

          <div className="form-group">
            <label>Address 1</label>
            <input
              type="text"
              name="address1"
              value={form.address1}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Address 2</label>
            <input
              type="text"
              name="address2"
              value={form.address2}
              onChange={handleChange}
            />
          </div>

          {/* ================= BANK ================= */}

          <div className="form-group">
            <label>Bank Name</label>
            <input
              type="text"
              name="bankName"
              value={form.bankName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Bank Ac #</label>
            <input
              type="text"
              name="bankAccount"
              value={form.bankAccount}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>IFSC Code</label>
            <input
              type="text"
              name="ifscCode"
              value={form.ifscCode}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Sub Type</label>
            <select
              name="subType"
              value={form.subType}
              onChange={handleChange}
            >
              <option value="">Select Sub Type</option>
              <option value="Retail">Retail</option>
              <option value="Wholesale">Wholesale</option>
              <option value="Corporate">Corporate</option>
            </select>
          </div>

          <div className="form-group">
            <label>Service Start Date</label>
            <input
              type="text"
              name="serviceStartDate"
              placeholder="DD/MM/YYYY"
              value={form.serviceStartDate}
              onChange={handleChange}
            />
          </div>

        </div>

        {/* ================= ACTIVE ================= */}

        <div className="toggle-section">
          <label>Is Active</label>

          <button
            type="button"
            className={`toggle ${form.isActive ? "active" : ""}`}
            onClick={() => handleToggle("isActive")}
          >
            <span></span>
          </button>
        </div>
        {/* ================= SUBMIT ================= */}

        <div className="submit-section">
          <button
            type="submit"
            className="submit-button"
          >
            Submit
          </button>
        </div>

      </form>
    </div>
  );
}

export default Customer;