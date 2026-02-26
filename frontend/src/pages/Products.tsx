import { useEffect, useState } from "react";
import api from "../api";
import { Product } from "../types/Product";

type RawMaterial = {
  id: number;
  code: string;
  name: string;
  stockQuantity: number;
};

type ProductMaterialLink = {
  id: number;
  rawMaterial: RawMaterial;
  quantity: number;
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [links, setLinks] = useState<ProductMaterialLink[]>([]);
  const [error, setError] = useState("");

  // Create Product form
  const [form, setForm] = useState({
    code: "",
    name: "",
    price: "", 
  });

  // Selection + link material form
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [materialId, setMaterialId] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);

  // LOAD DATA
  const loadProducts = async () => {
    const res = await api.get("/products");
    setProducts(res.data);
  };

  const loadMaterials = async () => {
    const res = await api.get("/raw-materials");
    setMaterials(res.data);
  };

  const loadLinks = async (productId: number) => {
    const res = await api.get(`/product-materials/by-product/${productId}`);
    setLinks(res.data);
  };

  useEffect(() => {
    (async () => {
      try {
        setError("");
        await Promise.all([loadProducts(), loadMaterials()]);
      } catch (e) {
        setError("Failed to load data (products/materials)");
      }
    })();
  }, []);

  // CREATE PRODUCT
  const createProduct = async () => {
    try {
      setError("");

      const priceNumber = Number(form.price);
      if (form.price === "" || Number.isNaN(priceNumber)) {
        setError("Price is required.");
        return;
      }

      await api.post("/products", {
        code: form.code,
        name: form.name,
        price: priceNumber,
      });

      setForm({
        code: "",
        name: "",
        price: "",
      });

      await loadProducts();
    } catch (e) {
      setError("Failed to create product");
    }
  };

  // DELETE PRODUCT (with force option)
  const deleteProduct = async (id: number) => {
    if (!confirm("Delete this product?")) return;

    try {
      setError("");
      await api.delete(`/products/${id}`);

      if (selectedProductId === id) {
        setSelectedProductId(null);
        setLinks([]);
      }

      await loadProducts();
    } catch (err: any) {
      const status = err?.response?.status;

      // if linked => 409, offer force delete
      if (status === 409) {
        const ok = confirm(
          "This product has raw materials linked.\n" +
            "If you delete it, those links will also be deleted.\n\n" +
            "Delete anyway?"
        );
        if (!ok) return;

        try {
          setError("");
          await api.delete(`/products/${id}?force=true`);

          if (selectedProductId === id) {
            setSelectedProductId(null);
            setLinks([]);
          }

          await loadProducts();
        } catch (e: any) {
          const msg = e?.response?.data || "Failed to force delete product.";
          setError(String(msg));
        }
        return;
      }

      const msg =
        err?.response?.data || "Cannot delete product (unexpected error).";
      setError(String(msg));
    }
  };

  // LINK MATERIAL TO PRODUCT
  const linkMaterial = async () => {
    
    if (!selectedProductId) {
      setError(
        "You must select a product first (click a row in the table) to link materials."
      );
      return;
    }
    if (!materialId) {
      setError("Select a raw material.");
      return;
    }
    if (!quantity || quantity <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    try {
      setError("");
      await api.post("/product-materials", {
        productId: selectedProductId,
        rawMaterialId: materialId,
        quantity: quantity,
      });

      await loadLinks(selectedProductId);
      alert("Material linked to product!");
    } catch (e) {
      setError("Failed to link material to product");
    }
  };

  // DELETE LINK product-material
  const deleteLink = async (linkId: number) => {
    if (!confirm("Remove this material from the product?")) return;

    try {
      setError("");
      await api.delete(`/product-materials/${linkId}`);
      if (selectedProductId) await loadLinks(selectedProductId);
    } catch (err: any) {
      const msg = err?.response?.data || "Failed to remove material link.";
      setError(String(msg));
    }
  };

  return (
    <div>
      <h4>Products</h4>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* CREATE PRODUCT FORM */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-md-3">
          <input
            className="form-control"
            placeholder="Code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
        </div>

        <div className="col-12 col-md-5">
          <input
            className="form-control"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="col-12 col-md-2">
          <input
            type="number"
            className="form-control"
            placeholder="Price (e.g. 1200)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            min={0}
            step="0.01"
          />
        </div>

        <div className="col-12 col-md-2">
          <button className="btn btn-primary w-100" onClick={createProduct}>
            Add
          </button>
        </div>
      </div>

      {/* PRODUCTS TABLE */}
      <table className="table table-striped">
        <thead>
          <tr>
            <th style={{ width: 80 }}>ID</th>
            <th>Code</th>
            <th>Name</th>
            <th style={{ width: 120 }}>Price</th>
            <th style={{ width: 80 }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr
              key={p.id}
              onClick={async () => {
                setSelectedProductId(p.id);
                await loadLinks(p.id);
              }}
              style={{
                cursor: "pointer",
                backgroundColor:
                  selectedProductId === p.id ? "#2c2c2c" : undefined,
              }}
              title="Click to select this product"
            >
              <td>{p.id}</td>
              <td>{p.code}</td>
              <td>{p.name}</td>
              <td>{p.price}</td>
              <td className="text-end">
                <button
                  className="btn btn-sm btn-outline-danger"
                  title="Delete product"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteProduct(p.id);
                  }}
                >
                  🗑
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* LINK MATERIAL UI */}
      <div className="mt-4">
        <h5>Link Raw Material to a Product (RF007)</h5>

        
        {!selectedProductId && (
          <div className="alert alert-info">
            Select a product from the table first to enable linking materials.
          </div>
        )}

        <div className="mb-2 text-muted">
          Selected product ID:{" "}
          <strong>{selectedProductId ? selectedProductId : "none"}</strong>
          <span className="ms-2">(click a product row above)</span>
        </div>

        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-6">
            <label className="form-label">Raw Material</label>
            <select
              className="form-select"
              value={materialId || ""}
              onChange={(e) => setMaterialId(Number(e.target.value))}
              disabled={!selectedProductId}
            >
              <option value="">Select material</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (stock: {m.stockQuantity})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label">Quantity (per unit)</label>
            <input
              type="number"
              className="form-control"
              value={quantity}
              min={1}
              onChange={(e) => setQuantity(Number(e.target.value))}
              disabled={!selectedProductId}
            />
          </div>

          <div className="col-12 col-md-3">
            <button
              className="btn btn-warning w-100"
              onClick={linkMaterial}
              disabled={!selectedProductId}
            >
              Link Material
            </button>
          </div>
        </div>

        {/* LINKED MATERIALS LIST */}
        {selectedProductId && (
          <div className="mt-4">
            <h6>Linked Materials</h6>

            {links.length === 0 ? (
              <div className="text-muted">No materials linked yet.</div>
            ) : (
              <table className="table table-sm table-striped">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th style={{ width: 160 }}>Qty / Unit</th>
                    <th style={{ width: 80 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((l) => (
                    <tr key={l.id}>
                      <td>
                        {l.rawMaterial?.name}{" "}
                        <span className="text-muted">
                          (stock: {l.rawMaterial?.stockQuantity})
                        </span>
                      </td>
                      <td>{l.quantity}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Remove material"
                          onClick={() => deleteLink(l.id)}
                        >
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}