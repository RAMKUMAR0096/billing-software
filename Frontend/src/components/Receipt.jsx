import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import vete from "../assets/Vete.png";
import "./Receipt.css";

function Receipt() {
  const navigate = useNavigate();
  const { id } = useParams();
  const printTriggeredRef = useRef(false);

  const [billType, setBillType] = useState("with_gst");
  const [items, setItems] = useState([]);
  const [bill, setBill] = useState({
    clientName: "",
    billNumber: "",
    billDate: "",
  });

  const [totals, setTotals] = useState({
    totalAmount: 0,
    totalGst: 0,
    total: 0,
    amountPaid: 0,
    pendingAmount: 0,
  });

  const [payments, setPayments] = useState([]);
  const [companyInfo, setCompanyInfo] = useState({
    name: "VETRIVELVAN TRANSPORT",
    proprietor: "PUSHPARAJ. M",
    address: "No.19/11, Ettiyamman Kovil Street,\nNear Karur Vaishya Bank,\nL.M.Kuppam,\nAmbur-635802,\nTirupathur District",
    gstin: "33ATCPP8634J2ZE",
    pan: "ATCPP8634J",
    stateCode: "33",
    phone: "9894388505",
    bankName: "CANARA BANK",
    accountNo: "120023794939",
    ifsc: "CNRB0000959",
    branch: "AMBUR",
    logo: ""
  });

  useEffect(() => {
    const savedCompany = localStorage.getItem("companyPrintSetup");

    if (savedCompany) {
      try {
        const saved = JSON.parse(savedCompany);

        setCompanyInfo((prev) => ({
          ...prev,
          name: saved.name || prev.name,
          proprietor: saved.proprietor || prev.proprietor,
          address: saved.address || prev.address,
          phone: saved.phone || prev.phone,

          pan: saved.pan || prev.pan,
          gstin: saved.gstin || prev.gstin,
          stateCode: saved.stateCode || prev.stateCode,

          bankName: saved.bankName || prev.bankName,
          accountNo: saved.accountNo || prev.accountNo,
          ifsc: saved.ifsc || prev.ifsc,
          branch: saved.branch || prev.branch,

          logo: saved.logo || prev.logo,
        }));
      } catch (e) {
        console.error("Error parsing company print setup:", e);
      }
    }

    const fetchBillDetails = async () => {
      try {
        const billId = id || 1;
        const response = await api(`/api/bills/${billId}`);
        const data = await response.json();

        if (data.success && data.bill) {
          const type = data.bill.bill_type || "with_gst";
          setBillType(type);

          setBill({
            clientName: data.bill.clientName || data.bill.customer_name || data.bill.client_name || "N/A",
            billNumber: `VVT-${String(data.bill.bill_id || billId).padStart(5, "0")}`,
            billDate: data.bill.bill_date ? data.bill.bill_date.split('T')[0] : "N/A",
          });

          setItems((data.items || []).map(item => {
            const cgst = Number(item.cgst_amount || 0);
            const sgst = Number(item.sgst_amount || 0);
            const net = Number(item.net_amount || 0);
            const totalGstAmt = cgst + sgst;
            const gstRate = net > 0 ? (totalGstAmt / net) * 100 : 0;

            return {
              id: item.bill_detail_id || item.item_id,
              productName: item.productName || item.item_name || "Item",
              qty: item.quantity || 0,
              uom: item.uom || "Nos",
              price: item.unit_price || 0,
              gst: gstRate.toFixed(0),
              totalPrice: net,
              totalGst: totalGstAmt,
              total: item.total_amount || 0,
            };
          }));

          const totalPaid = (data.payments || []).reduce((sum, p) => sum + Number(p.amount_paid || 0), 0);
          const grandTotal = Number(data.bill.grand_total || 0);
          const subTotal = Number(data.bill.sub_total || 0);
          const cgstTotal = Number(data.bill.cgst_total || 0);
          const sgstTotal = Number(data.bill.sgst_total || 0);

          setTotals({
            totalAmount: subTotal,
            totalGst: cgstTotal + sgstTotal,
            total: grandTotal,
            amountPaid: totalPaid,
            pendingAmount: grandTotal - totalPaid,
          });

          setPayments(data.payments || []);
          if (!printTriggeredRef.current) {
            printTriggeredRef.current = true;
            setTimeout(() => {
              window.print();
            }, 600);
          }
        }
      } catch (error) {
        console.error("Error fetching bill details:", error);
      }
    };

    fetchBillDetails();
  }, [id]);

  const isTaxable = billType === "with_gst";

  return (
    <div className="receipt-wrapper">

      {/* Top Action Bar */}
      <div className="receipt-actions-bar no-print" style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", maxWidth: "210mm", margin: "0 auto 20px auto" }}>
        <button
          onClick={() => navigate(-1)}
          style={{ padding: "10px 20px", background: "#4b5563", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}
        >
          ← Back
        </button>
        <button
          onClick={() => window.print()}
          style={{ padding: "10px 20px", background: "#10b981", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}
        >
          Print Receipt
        </button>
      </div>

      {/* A4 Strict Container */}
      <div id="printable-receipt" className="receipt-card" style={{ background: "#fff", width: "210mm", height: "297mm", padding: "15mm 20mm", margin: "auto", boxSizing: "border-box", borderRadius: "8px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", overflow: "hidden" }}>

        {/* ================= COMPANY HEADER ================= */}
        <div
          style={{
            border: "1px solid #1e293b",
            padding: "12px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "170px 1fr 180px",
              alignItems: "center",
              gap: "15px",
            }}
          >
            {/* LOGO */}
            <div style={{ textAlign: "center" }}>
              {companyInfo.logo ? (
                <img
                  src={companyInfo.logo}
                  alt="Company Logo"
                  style={{
                    height: "110px",
                    maxWidth: "165px",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <img
                  src={vete}
                  alt="Default Logo"
                  style={{
                    height: "110px",
                    maxWidth: "165px",
                    objectFit: "contain",
                  }}
                />
              )}
            </div>

            {/* COMPANY DETAILS */}
            <div style={{ textAlign: "center" }}>
              <h1
                style={{
                  margin: "0 0 4px",
                  fontSize: "21px",
                  fontWeight: "900",
                  color: "#111827",
                }}
              >
                {companyInfo.name}
              </h1>

              <div
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  marginBottom: "4px",
                  color: "#1f2937",
                }}
              >
                Proprietor : {companyInfo.proprietor}
              </div>

              <div
                style={{
                  fontSize: "11px",
                  lineHeight: "1.45",
                  color: "#374151",
                }}
              >
                {String(companyInfo.address || "")
                  .replace(/,\s*\r?\n+/g, ", ")
                  .replace(/\r?\n+/g, ", ")}
              </div>
            </div>

            {/* TAX DETAILS */}
            <div
              style={{
                borderLeft: "1px solid #cbd5e1",
                paddingLeft: "12px",
                fontSize: "11px",
                lineHeight: "1.7",
              }}
            >
              <div>
                <strong>PAN:</strong> {companyInfo.pan}
              </div>

              <div>
                <strong>GSTIN:</strong> {companyInfo.gstin}
              </div>

              <div>
                <strong>STATE CODE:</strong> {companyInfo.stateCode}
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Title Badge */}
        <div style={{ textAlign: "center", margin: "12px 0" }}>
          <span className="print-badge" style={{ padding: "6px 22px", background: "#4f46e5", color: "#fff", fontWeight: "bold", borderRadius: "6px", fontSize: "13px", letterSpacing: "1px", display: "inline-block" }}>
            Bill Details
          </span>
        </div>

        {/* Customer & Bill Metadata */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "12px", background: "#f8fafc", padding: "10px 12px", borderRadius: "6px", border: "1px solid #e2e8f0", marginBottom: "15px" }}>
          <div>
            <label style={{ display: "block", fontSize: "10px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "2px" }}>Customer</label>
            <div style={{ padding: "6px 10px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "13px", fontWeight: "600", color: "#0f172a" }}>
              {bill.clientName}
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "10px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "2px" }}>Bill Number</label>
            <div style={{ padding: "6px 10px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "13px", fontWeight: "600", color: "#0f172a" }}>
              {bill.billNumber}
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "10px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "2px" }}>Bill Date</label>
            <div style={{ padding: "6px 10px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "13px", fontWeight: "600", color: "#0f172a" }}>
              {bill.billDate}
            </div>
          </div>
        </div>

        {/* Product Details Section */}
        <div style={{ marginBottom: "15px", border: "1px solid #e2e8f0", borderRadius: "6px", overflow: "hidden" }}>
          <h4 style={{ margin: 0, padding: "8px 12px", background: "#f1f5f9", fontSize: "13px", color: "#1e293b", borderBottom: "1px solid #e2e8f0" }}>Product Details</h4>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left", color: "#475569" }}>
                <th style={{ padding: "8px 10px" }}>Product Name</th>
                <th style={{ padding: "8px 10px" }}>Qty</th>
                <th style={{ padding: "8px 10px" }}>UOM</th>
                <th style={{ padding: "8px 10px" }}>Price</th>
                {isTaxable && <th style={{ padding: "8px 10px" }}>GST %</th>}
                {isTaxable && <th style={{ padding: "8px 10px" }}>Net Amount</th>}
                {isTaxable && <th style={{ padding: "8px 10px" }}>Total GST</th>}
                <th style={{ padding: "8px 10px", textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={isTaxable ? "8" : "5"} style={{ textAlign: "center", padding: "12px", color: "#64748b" }}>
                    No items found for this bill
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid #f1f5f9", color: "#334155" }}>
                    <td style={{ padding: "8px 10px" }}>{item.productName}</td>
                    <td style={{ padding: "8px 10px" }}>{item.qty}</td>
                    <td style={{ padding: "8px 10px" }}>{item.uom}</td>
                    <td style={{ padding: "8px 10px" }}>₹{Number(item.price).toFixed(2)}</td>
                    {isTaxable && <td style={{ padding: "8px 10px" }}>{item.gst}%</td>}
                    {isTaxable && <td style={{ padding: "8px 10px" }}>₹{Number(item.totalPrice).toFixed(2)}</td>}
                    {isTaxable && <td style={{ padding: "8px 10px" }}>₹{Number(item.totalGst).toFixed(2)}</td>}
                    <td style={{ padding: "8px 10px", textAlign: "right", fontWeight: "bold" }}>₹{Number(item.total).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Grand Total & Payment Summary */}
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "15px", background: "#f8fafc", padding: "15px", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
          <div>
            {isTaxable && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "12px", color: "#475569" }}>
                <span>Total Net Amount:</span>
                <span>₹{totals.totalAmount.toFixed(2)}</span>
              </div>
            )}
            {isTaxable && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "12px", color: "#475569" }}>
                <span>Total GST (CGST + SGST):</span>
                <span>₹{totals.totalGst.toFixed(2)}</span>
              </div>
            )}

            <div style={{ padding: "10px 14px", background: "#e0e7ff", border: "1px solid #c7d2fe", borderRadius: "6px", fontSize: "16px", fontWeight: "800", color: "#312e81", marginBottom: "10px" }}>
              Grand Total: ₹{totals.total.toFixed(2)}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <div style={{ padding: "8px 10px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: "6px" }}>
                <label style={{ display: "block", fontSize: "10px", color: "#64748b", fontWeight: "700" }}>Amount Paid</label>
                <span style={{ fontSize: "13px", fontWeight: "bold", color: "#059669" }}>₹{totals.amountPaid.toFixed(2)}</span>
              </div>
              <div style={{ padding: "8px 10px", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "6px" }}>
                <label style={{ display: "block", fontSize: "10px", color: "#991b1b", fontWeight: "700" }}>Pending Amount</label>
                <span style={{ fontSize: "13px", fontWeight: "bold", color: "#991b1b" }}>₹{totals.pendingAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div style={{ background: "#fff", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "12px" }}>
            <h5 style={{ margin: "0 0 8px 0", fontSize: "12px", color: "#334155", textTransform: "uppercase" }}>Payment History</h5>
            {payments.length === 0 ? (
              <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>No payments recorded yet.</p>
            ) : (
              payments.map((p, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", padding: "3px 0", borderBottom: "1px solid #f1f1f1", color: "#334155" }}>
                  <span><strong>₹{Number(p.amount_paid || 0).toFixed(2)}</strong></span>
                  <span>{p.payment_method || "Cash"}</span>
                  <span>{p.payment_date ? p.payment_date.split('T')[0] : ''}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ================= BANK DETAILS ================= */}
        <div
          style={{
            marginTop: "15px",
            border: "1px solid #1e293b",
          }}
        >
          <div
            style={{
              background: "#e5e7eb",
              textAlign: "center",
              padding: "6px",
              fontWeight: "800",
              fontSize: "13px",
              borderBottom: "1px solid #1e293b",
            }}
          >
            VETRIVELVAN TRANSPORT BANK DETAILS
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "150px 1fr",
              fontSize: "12px",
            }}
          >
            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              BANK NAME
            </div>
            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              : {companyInfo.bankName}
            </div>

            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              ACCOUNT NO
            </div>
            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              : {companyInfo.accountNo}
            </div>

            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              IFSC CODE
            </div>
            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              : {companyInfo.ifsc}
            </div>

            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              BRANCH
            </div>
            <div style={{ padding: "5px 8px", fontWeight: "700" }}>
              : {companyInfo.branch}
            </div>
          </div>
        </div>

        {/* ================= FOOTER ================= */}
        <div
          style={{
            marginTop: "12px",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "11px",
            color: "#475569",
          }}
        >
          <span>
            PAN: <strong>{companyInfo.pan}</strong>
          </span>

          <span>
            GSTIN: <strong>{companyInfo.gstin}</strong>
          </span>

          <span>
            State Code: <strong>{companyInfo.stateCode}</strong>
          </span>
        </div>
      </div>

      {/* Strict Single Page A4 Print CSS rules */}
      <style>{`
        @media print {
          @page { 
            size: A4 portrait; 
            margin: 0mm; 
          }
          html, body {
            width: 210mm;
            height: 297mm;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            overflow: hidden !important;
          }
          body * { visibility: hidden; }
          #printable-receipt, #printable-receipt * { visibility: visible; }
          #printable-receipt { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 210mm !important; 
            height: 297mm !important;
            border: none !important; 
            box-shadow: none !important; 
            padding: 12mm 15mm !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          .print-badge {
            background-color: #4f46e5 !important;
            color: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export default Receipt;