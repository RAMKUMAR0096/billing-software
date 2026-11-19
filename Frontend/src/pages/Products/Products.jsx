
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFeedback } from "../../components/Feedback";
import { api } from "../../api/client";
import "./Products.css";

function Products() {
  const navigate = useNavigate();
  const { toast, confirm } = useFeedback();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  // Fetch only active products (status = 1)
  const fetchProducts = async () => {
    try {
      const response = await api("/api/items");
      const data = await response.json();

      console.table(
  (data.items || []).map((product) => ({
    id: product.item_id,
    code: product.item_code,
    name: product.item_name,
    status: product.status,
  }))
);

      if (!response.ok || !data.success) {
        console.error("Product API error:", data.error);
        toast.error(data.error || "Failed to load products");
        return;
      }

      const activeProducts = (data.items || []).filter(
        (product) => Number(product.status) === 1
      );

      setProducts(activeProducts);

    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Could not load products from the server.");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = await confirm({
      title: "Delete product",
      message: "Are you sure you want to delete this product?",
      confirmText: "Delete",
      danger: true,
    });

    if (!confirmed) return;

    try {
      const response = await api(`/api/items/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

console.table(
  data.items?.map(p => ({
    id: p.item_id,
    code: p.item_code,
    name: p.item_name,
    status: p.status
  }))
);
      if (!response.ok || !data.success) {
        toast.error(data.error || "Failed to delete product");
        return;
      }

      setProducts((prev) =>
        prev.filter(
          (product) =>
            Number(product.item_id || product.id) !== Number(id)
        )
      );

      toast.success("Product deleted successfully");
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Could not connect to the backend server.");
    }
  };
  const sortedProducts = [...products].sort((a, b) =>
  String(a.code || a.item_code).localeCompare(
    String(b.code || b.item_code),
    undefined,
    { numeric: true }
  )
);

  
  // Search products using code-wise sorted data
const filteredProducts = sortedProducts.filter((product) => {
  const code = String(product.item_code || product.code || "");
  const name = String(product.item_name || product.name || "");
  const query = search.toLowerCase();

  return (
    code.toLowerCase().includes(query) ||
    name.toLowerCase().includes(query)
  );
});

  return (
    <div className="products-page">
      <div className="products-header">
        <div className="breadcrumb">
          Products <span>›</span> Product Items
        </div>

        <div className="products-actions">
          <input
            type="text"
            placeholder="Search by Code or Name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="button" className="filter-button">
            Filter
          </button>

          <button
            type="button"
            className="add-button"
            onClick={() => navigate("/products/add")}
          >
            +
          </button>
        </div>
      </div>

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Tax / GST</th>
              <th>MRP</th>
              <th>Selling Price</th>
              <th>SKU</th>
              <th>UOM</th>
              {/* <th>Product Type</th> */}
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="11" className="no-data">
                  Showing 0-0 of 0 products
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const prodId = product.item_id || product.id;
                const prodCode =
                  product.item_code || product.code || "-";
                const prodName =
                  product.item_name || product.name || "-";

                const firstTier = product.tiers?.find(
                  (tier) => Number(tier.min_qty) === 1
                );

                const prodPrice =
                  firstTier?.total_price ??
                  product.total_price ??
                  product.sellingPrice ??
                  "-";

                return (
                  <tr key={prodId}>
                    <td>{prodCode}</td>
                    <td>{prodName}</td>
                    <td>{product.category || "General"}</td>
                    <td>-</td>
                    <td>{product.mrp || "-"}</td>
                    <td>
                      {prodPrice !== "-" ? `₹ ${prodPrice}` : "-"}
                    </td>
                    <td>{product.sku || "-"}</td>
                    <td>{product.uom || "Nos"}</td>
                    {/* <td>
                      {product.product_type ||
                        product.productType ||
                        product.type ||
                        "Goods"}
                    </td> */}
                    <td>
                      <span className="status-active">
                        Active
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() =>
                            navigate(`/products/edit/${prodId}`)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(prodId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Products;
