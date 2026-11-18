
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFeedback } from "../../components/Feedback";
import { api } from "../../api/client";
import "./AddProduct.css";

function AddProduct({ products = [], setProducts }) {
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const { id } = useParams();

  const [selectedProduct, setSelectedProduct] = useState("");
  const [productOptions, setProductOptions] = useState([]);

  const [form, setForm] = useState({
    code: "",
    name: "",
    category: "",
    subCategory: "",
    productType: "",
    uom: "",
    hsnSac: "",
    purchasePrice: "",
    sellingPrice: "",
    mrp: "",
    discountMode: "",
    discount: "",
    gst: "0",
    interStateGst: "0",
    centralGst: "0",
    stateGst: "0",
    productRegNo: "",
    description: "",
    isActive: true,
    image: null,
    priceTier1: "",
    priceTier2: "",
    priceTier3: "",
    isEditable: false,
  });

  // Load only active products for the dropdown.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api("/api/items");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to load products");
        }

        const activeProducts = (data.items || []).filter(
          (product) => Number(product.status) === 1
        );

        setProductOptions(activeProducts);

        if (typeof setProducts === "function") {
          setProducts(activeProducts);
        }
      } catch (error) {
        console.error("Error loading products:", error);
      }
    };

    fetchProducts();
  }, []);

  // Generate the next product code.
  useEffect(() => {
    if (id) return;

    const fetchNextCode = async () => {
      try {
        const response = await api("/api/items/next-code");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch product code");
        }

        if (data.success) {
          setForm((prev) => ({
            ...prev,
            code: data.item_code || "",
          }));
        }
      } catch (error) {
        console.error("Failed to fetch product code:", error);
      }
    };

    fetchNextCode();
  }, [id]);

  // Fetch product details when editing.
  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        const response = await api(`/api/items/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to fetch product");
        }

        const prod = data.product || data.item;

        if (!prod) {
          throw new Error("Product details not found");
        }

        const tiers = prod.tiers || [];

        const tier1 =
          tiers.find((t) => Number(t.min_qty) === 1)?.total_price ?? "";

        const tier2 =
          tiers.find((t) => Number(t.min_qty) === 6)?.total_price ?? "";

        const tier3 =
          tiers.find((t) => Number(t.min_qty) === 8)?.total_price ?? "";

        setForm({
          code: prod.item_code || prod.code || "",
          name: prod.item_name || prod.name || "",

          category: prod.category || "General",
          subCategory: prod.sub_category || prod.subCategory || "General",
          productType: prod.product_type || prod.productType || "Goods",

          uom: prod.uom || "Nos",
          hsnSac: prod.hsn_sac || prod.hsnSac || "",

          purchasePrice:
            prod.purchase_price ?? prod.purchasePrice ?? "",

          sellingPrice: prod.sellingPrice ?? "",

          mrp: prod.mrp ?? "",

          discountMode:
            prod.discount_mode || prod.discountMode || "",

          discount: prod.discount ?? "",

          gst: String(prod.gst ?? 0),

          interStateGst: String(
            prod.inter_state_gst ?? prod.interStateGst ?? 0
          ),

          centralGst: String(
            prod.central_gst ?? prod.centralGst ?? 0
          ),

          stateGst: String(
            prod.state_gst ?? prod.stateGst ?? 0
          ),

          productRegNo:
            prod.product_reg_no || prod.productRegNo || "",

          description: prod.description || "",

          isActive:
            Number(prod.status) === 1 ||
            (prod.status === undefined && prod.isActive !== false),

          image: null,

          priceTier1: tier1,
          priceTier2: tier2,
          priceTier3: tier3,

          isEditable: Boolean(prod.is_editable ?? prod.isEditable),
        });
      } catch (error) {
        console.error("Error fetching product for edit:", error);
        toast.error(error.message || "Failed to load product details");
      }
    };

    fetchProduct();
  }, [id]);

  // Handle form inputs.
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files?.[0] || null
          : value,
    }));
  };

  // Save or update product.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const selling = Number(form.sellingPrice) || 0;

    const status = form.isActive ? 1 : 2;

    const url = id ? `/api/items/${id}` : "/api/items";
    const method = id ? "PUT" : "POST";

    const payload = {
      item_code: form.code,
      item_name: form.name,
      description: form.description,

      category: form.category,
      subCategory: form.subCategory,
      productType: form.productType,
      uom: form.uom,
      hsnSac: form.hsnSac,

      purchasePrice: form.purchasePrice,
      mrp: form.mrp,
      discountMode: form.discountMode,
      discount: form.discount,
      productRegNo: form.productRegNo,

      gst: 0,
      interStateGst: 0,
      centralGst: 0,
      stateGst: 0,

      is_editable: form.isEditable,

      // Active = 1, Inactive = 2.
      status,

      price_tier_1:
        form.priceTier1 !== ""
          ? Number(form.priceTier1)
          : selling,

      price_tier_2:
        form.priceTier2 !== ""
          ? Number(form.priceTier2)
          : 0,

      price_tier_3:
        form.priceTier3 !== ""
          ? Number(form.priceTier3)
          : 0,

      min_qty: 1,
      max_qty: 9999,
      total_price: selling,
      net_amount: selling,
    };

    try {
      const response = await api(url, {
        method,
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save product");
      }

      if (typeof setProducts === "function") {
        if (id) {
          if (status === 1) {
            setProducts((prevProducts) =>
              prevProducts.map((product) =>
                String(product.id || product.item_id) === String(id)
                  ? {
                      ...product,
                      ...payload,
                      id: Number(id),
                      item_id: Number(id),
                      item_code: form.code,
                      item_name: form.name,
                      status: 1,
                    }
                  : product
              )
            );
          } else {
            // Remove inactive product from the active products list.
            setProducts((prevProducts) =>
              prevProducts.filter(
                (product) =>
                  String(product.id || product.item_id) !== String(id)
              )
            );
          }
        } else if (status === 1) {
          const newProduct = {
            id: data.item_id,
            item_id: data.item_id,
            item_code: data.item_code,
            item_name: data.item_name,
            status: 1,
          };

          setProducts((prevProducts) => [
            ...prevProducts,
            newProduct,
          ]);
        }
      }

      toast.success(
        id
          ? status === 1
            ? "Product updated successfully"
            : "Product updated as inactive"
          : "Product saved successfully"
      );

      navigate("/products");
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error(error.message || "Could not connect to the backend server.");
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-header">
        <div className="add-product-breadcrumb">
          <span>Products</span>
          <span>›</span>
          <span>{id ? "Edit Product" : "Add Product"}</span>
        </div>

        <div className="product-status">
          <span>Status</span>

          <select
            name="isActive"
            value={String(form.isActive)}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                isActive: e.target.value === "true",
              }))
            }
            style={{
              padding: "5px",
              border: "1px solid #ccc",
              borderRadius: "4px",
            }}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <div className="add-product-container">
        <h2>{id ? "Edit Product Details" : "Product Details"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="product-form-grid">
            <div className="form-field">
              <label>
                Product Code <span>*</span>
              </label>
              <input
                type="text"
                name="code"
                value={form.code || ""}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label>
                Product Name <span>*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name || ""}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label>Product</label>
              <select
                name="selectedProduct"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                <option value="">Select Product</option>

                {productOptions.map((product) => (
                  <option
                    key={product.item_id}
                    value={product.item_id}
                  >
                    {product.item_code} - {product.item_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>
                Category <span>*</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="form-field">
              <label>Sub Category</label>
              <select
                name="subCategory"
                value={form.subCategory}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="form-field">
              <label>
                Product Type <span>*</span>
              </label>
              <select
                name="productType"
                value={form.productType}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>
                <option value="Goods">Goods</option>
                <option value="Service">Service</option>
              </select>
            </div>

            <div className="form-field">
              <label>
                UOM <span>*</span>
              </label>
              <select
                name="uom"
                value={form.uom}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>
                <option value="Nos">Nos</option>
                <option value="Kg">Kg</option>
                <option value="Box">Box</option>
                <option value="Litre">Litre</option>
                <option value="Pc">Pc</option>
              </select>
            </div>

            <div className="form-field">
              <label>HSN / SAC No</label>
              <input
                type="text"
                name="hsnSac"
                value={form.hsnSac}
                onChange={handleChange}
                placeholder="Enter HSN / SAC number"
              />
            </div>

            <div className="form-field">
              <label>GST / Tax (%)</label>
              <select
                name="gst"
                value={form.gst}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>

            <div className="form-field">
              <label>Purchase Price</label>
              <input
                type="number"
                name="purchasePrice"
                value={form.purchasePrice}
                onChange={handleChange}
                placeholder="Enter purchase price"
              />
            </div>

            <div className="form-field">
              <label>
                Base Selling Price (Incl. GST) <span>*</span>
              </label>
              <input
                type="number"
                name="sellingPrice"
                value={form.sellingPrice}
                onChange={handleChange}
                placeholder="Enter base selling price"
                required
              />
            </div>

            <div className="form-field">
              <label>Price for Qty (1 - 5)</label>
              <input
                type="number"
                name="priceTier1"
                value={form.priceTier1}
                onChange={handleChange}
                placeholder="Price for 1-5 qty"
              />
            </div>

            <div className="form-field">
              <label>Price for Qty (6 - 7)</label>
              <input
                type="number"
                name="priceTier2"
                value={form.priceTier2}
                onChange={handleChange}
                placeholder="Price for 6-7 qty"
              />
            </div>

            <div className="form-field">
              <label>Price for Qty (8 - 10000)</label>
              <input
                type="number"
                name="priceTier3"
                value={form.priceTier3}
                onChange={handleChange}
                placeholder="Price for 8-10000 qty"
              />
            </div>

            <div className="form-field">
              <label>MRP</label>
              <input
                type="number"
                name="mrp"
                value={form.mrp}
                onChange={handleChange}
                placeholder="Enter MRP"
              />
            </div>

            <div className="form-field">
              <label>Discount Mode</label>
              <select
                name="discountMode"
                value={form.discountMode}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Percentage">Percentage</option>
                <option value="Flat">Flat</option>
              </select>
            </div>

            <div className="form-field">
              <label>Discount</label>
              <input
                type="number"
                name="discount"
                value={form.discount}
                onChange={handleChange}
                placeholder="Enter discount"
              />
            </div>

            <div className="form-field">
              <label>GST / Tax (%)</label>
              <input type="number" value="0" readOnly />
            </div>

            <div className="form-field">
              <label>
                <input
                  type="checkbox"
                  name="isEditable"
                  checked={form.isEditable}
                  onChange={handleChange}
                />
                Editable
              </label>
            </div>

            <div className="form-field description-field">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter product description"
                rows="4"
              />
            </div>

            <div className="form-field">
              <label>Product Image</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="add-product-buttons">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/products")}
            >
              Cancel
            </button>

            <button type="submit" className="save-button">
              {id ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
