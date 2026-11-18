import React, { useState, useEffect } from "react";

function PrintSetup() {
  const [formData, setFormData] = useState({
    name: "VETRIVELVAN TRANSPORT",
    proprietor: "PUSHPARAJ. M",
    address:
      "No.19/11, Ettiyamman Kovil Street,\nNear Karur Vaishya Bank,\nL.M.Kuppam,\nAmbur-635802,\nTirupathur District",
    gstin: "33ATCPP8634J2ZE",
    pan: "ATCPP8634J",
    stateCode: "33",
    phone: "9894388505",
    bankName: "CANARA BANK",
    accountNo: "120023794939",
    ifsc: "CNRB0000959",
    branch: "AMBUR",
    logo: "",
  });

  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("companyPrintSetup");

    if (saved) {
      try {
        setFormData((prev) => ({
          ...prev,
          ...JSON.parse(saved),
        }));
      } catch (e) {
        console.error("Error loading saved setup", e);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          logo: reader.result,
        }));
      };

      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    localStorage.setItem(
      "companyPrintSetup",
      JSON.stringify(formData)
    );

    setSuccessMsg(
      "Print header and company details updated successfully!"
    );

    setTimeout(() => {
      setSuccessMsg("");
    }, 3000);
  };

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "650px",
        margin: "auto",
        fontFamily:
          "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <div
        style={{
          background: "#ffffff",
          padding: "35px",
          borderRadius: "12px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
          border: "1px solid #e2e8f0",
        }}
      >
        <h2
          style={{
            margin: "0 0 8px 0",
            color: "#1e1b4b",
            fontSize: "24px",
            fontWeight: "800",
          }}
        >
          Print Header & Logo Setup
        </h2>

        <p
          style={{
            margin: "0 0 25px 0",
            color: "#64748b",
            fontSize: "14px",
          }}
        >
          Configure your professional company header details
          for invoices and receipts.
        </p>

        {successMsg && (
          <div
            style={{
              padding: "12px 16px",
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              borderRadius: "6px",
              marginBottom: "20px",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            {successMsg}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* COMPANY NAME */}

          <div>
            <label style={labelStyle}>
              Company Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="VETRIVELVAN TRANSPORT"
              style={inputStyle}
            />
          </div>

          {/* GST + PHONE */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "15px",
            }}
          >
            <div>
              <label style={labelStyle}>
                GSTIN / Tax ID
              </label>

              <input
                type="text"
                name="gstin"
                value={formData.gstin}
                onChange={handleChange}
                placeholder="33ATCPP8634J2ZE"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>
                Phone Number
              </label>

              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9894388505"
                style={inputStyle}
              />
            </div>
          </div>

          {/* ADDRESS */}

          <div>
            <label style={labelStyle}>
              Company Address
            </label>

            <textarea
              name="address"
              rows="5"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter complete company address..."
              style={{
                ...inputStyle,
                resize: "vertical",
              }}
            />
          </div>

         

          {/* LOGO PREVIEW */}

          {formData.logo && (
            <div style={{ marginTop: "5px" }}>
              <span
                style={{
                  display: "block",
                  fontSize: "11px",
                  color: "#64748b",
                  marginBottom: "5px",
                  fontWeight: "600",
                }}
              >
                Logo Preview:
              </span>

              <img
                src={formData.logo}
                alt="Logo Preview"
                style={{
                  height: "65px",
                  maxWidth: "150px",
                  objectFit: "contain",
                  border: "1px solid #e2e8f0",
                  padding: "4px",
                  borderRadius: "4px",
                  background: "#f8fafc",
                }}
              />
            </div>
          )}

          {/* SAVE */}

          <button
            type="submit"
            style={{
              marginTop: "10px",
              width: "100%",
              padding: "14px",
              background:
                "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: "pointer",
              boxShadow:
                "0 4px 12px rgba(79, 70, 229, 0.3)",
            }}
          >
            Save Print Setup
          </button>
        </form>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: "12px",
  fontWeight: "700",
  color: "#475569",
  textTransform: "uppercase",
  marginBottom: "6px",
};

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
};

export default PrintSetup;