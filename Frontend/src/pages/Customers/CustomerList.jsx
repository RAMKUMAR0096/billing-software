// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { useFeedback } from "../../components/Feedback";
// import { api } from "../../api/client";
// import "./CustomerList.css";

// function CustomerList() {
//   const navigate = useNavigate();
//   const { toast, confirm } = useFeedback();
//   const [customers, setCustomers] = useState([]);
//   const [search, setSearch] = useState("");
//   const [editingCustomer, setEditingCustomer] = useState(null);

//   useEffect(() => {
//     api("/api/customers")
//       .then((res) => res.json())
//       .then((data) => {
//         if (data.success) setCustomers(data.customers);
//       })
//       .catch((err) => console.error("Error fetching customers:", err));
//   }, []);

//   const filteredCustomers = customers.filter((c) => {
//     const q = search.toLowerCase();
//     const name = (c.customer_name || "").toLowerCase();
//     const code = (c.customer_code || "").toLowerCase();
//     const phone = (c.phone || "").toLowerCase();
//     const id = String(c.customer_id || "").toLowerCase();

//     return name.includes(q) || code.includes(q) || phone.includes(q) || id.includes(q);
//   });

//   const handleUpdate = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await api(`/api/customers/${editingCustomer.customer_id}`, {
//         method: "PUT",
//         body: JSON.stringify(editingCustomer),
//       });
//       const data = await res.json();
//       if (data.success) {
//         toast.success("Customer updated successfully!");
//         setEditingCustomer(null);
//         window.location.reload();
//       } else {
//         toast.error("Update failed: " + data.error);
//       }
//     } catch (err) {
//       console.error("Error updating customer:", err);
//       toast.error("Could not connect to the backend server.");
//     }
//   };

//   const handleDelete = async (id) => {
//     const confirmed = await confirm({
//       title: "Delete customer",
//       message: "Are you sure you want to delete this customer?",
//       confirmText: "Delete",
//       danger: true,
//     });
//     if (!confirmed) return;
//     try {
//       const res = await api(`/api/customers/${id}`, {
//         method: "DELETE",
//       });
//       const data = await res.json();
//       if (data.success) {
//         setCustomers(customers.filter((c) => c.customer_id !== id));
//         toast.success("Customer deleted successfully");
//       } else {
//         toast.error("Delete failed: " + data.error);
//       }
//     } catch (err) {
//       console.error("Error deleting customer:", err);
//       toast.error("Could not connect to the backend server.");
//     }
//   };

//   return (
//     <div className="products-page">
//       <div className="products-header">
//         <div className="breadcrumb">
//           Customers <span>›</span> <strong>Customer Directory</strong>
//         </div>
//         <div className="products-actions">
//           <input
//             type="text"
//             placeholder="Search by Code, Name, or Phone..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//           <button
//             type="button"
//             className="add-button"
//             onClick={() => navigate("/customers/add")}
//           >
//             =
//           </button>
//         </div>
//       </div>

//       <div className="products-table-container">
//         <table className="products-table">
//           <thead>
//             <tr>
//               <th>Code</th>
//               <th>Customer Name</th>
//               <th>Type</th>
//               <th>Phone</th>
//               <th>Email</th>
//               <th>City</th>
//               <th>Status</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredCustomers.length === 0 ? (
//               <tr>
//                 <td colSpan="8" className="no-data">No customers found.</td>
//               </tr>
//             ) : (
//               filteredCustomers.map((c) => (
//                 <tr key={c.customer_id}>
//                   <td>{c.customer_code || c.customer_id}</td>
//                   <td style={{ fontWeight: "600", color: "#0f172a" }}>{c.customer_name}</td>
//                   <td>{c.type || "General"}</td>
//                   <td>{c.phone || "-"}</td>
//                   <td>{c.email || "-"}</td>
//                   <td>{c.city || "-"}</td>
//                   <td>
//                     <span className="status-active">Active</span>
//                   </td>
//                   <td>
//                     <div className="action-buttons">
//                       <button
//                         type="button"
//                         className="edit-button"
//                         onClick={() => setEditingCustomer(c)}
//                       >
//                         Edit
//                       </button>
//                       <button
//                         type="button"
//                         className="delete-button"
//                         onClick={() => handleDelete(c.customer_id)}
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Modern Edit Modal */}
//       {editingCustomer && (
//         <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
//           <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", width: "450px", boxShadow: "0 10px 25px rgba(0,0,0,0.1)", border: "1px solid #e2e8f0" }}>
//             <h3 style={{ marginTop: 0, marginBottom: "20px", color: "#1e1b4b", fontSize: "20px", fontWeight: "800" }}>Edit Customer Details</h3>
//             <form onSubmit={handleUpdate}>
//               <div style={{ marginBottom: "16px" }}>
//                 <label style={{ display: "block", marginBottom: "6px", fontSize: "12px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Customer Name</label>
//                 <input 
//                   type="text" 
//                   value={editingCustomer.customer_name} 
//                   onChange={(e) => setEditingCustomer({...editingCustomer, customer_name: e.target.value})} 
//                   style={{ width: "100%", padding: "10px 14px", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "14px", outline: "none" }} 
//                   required 
//                 />
//               </div>
//               <div style={{ marginBottom: "16px" }}>
//                 <label style={{ display: "block", marginBottom: "6px", fontSize: "12px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Phone</label>
//                 <input 
//                   type="text" 
//                   value={editingCustomer.phone || ""} 
//                   onChange={(e) => setEditingCustomer({...editingCustomer, phone: e.target.value})} 
//                   style={{ width: "100%", padding: "10px 14px", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "14px", outline: "none" }} 
//                 />
//               </div>
//               <div style={{ marginBottom: "16px" }}>
//                 <label style={{ display: "block", marginBottom: "6px", fontSize: "12px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>Email</label>
//                 <input 
//                   type="email" 
//                   value={editingCustomer.email || ""} 
//                   onChange={(e) => setEditingCustomer({...editingCustomer, email: e.target.value})} 
//                   style={{ width: "100%", padding: "10px 14px", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "14px", outline: "none" }} 
//                 />
//               </div>
//               <div style={{ marginBottom: "24px" }}>
//                 <label style={{ display: "block", marginBottom: "6px", fontSize: "12px", fontWeight: "700", color: "#475569", textTransform: "uppercase" }}>City</label>
//                 <input 
//                   type="text" 
//                   value={editingCustomer.city || ""} 
//                   onChange={(e) => setEditingCustomer({...editingCustomer, city: e.target.value})} 
//                   style={{ width: "100%", padding: "10,px 14px", padding: "10px 14px", boxSizing: "border-box", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "14px", outline: "none" }} 
//                 />
//               </div>
//               <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
//                 <button type="button" onClick={() => setEditingCustomer(null)} style={{ padding: "10px 18px", background: "#f1f5f9", border: "1px solid #cbd5e1", color: "#334155", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>Cancel</button>
//                 <button type="submit" style={{ padding: "10px 18px", background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px", boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)" }}>Save Changes</button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default CustomerList;