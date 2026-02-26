import { useEffect, useState } from "react";
import api from "../api";

type RawMaterial = {
  id: number;
  code: string;
  name: string;
  stockQuantity: number;
};

export default function RawMaterials() {
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [form, setForm] = useState({ code: "", name: "", stockQuantity: 0 });
  const [error, setError] = useState("");

  const loadMaterials = async () => {
    const res = await api.get("/raw-materials");
    setMaterials(res.data);
  };

  useEffect(() => {
    loadMaterials().catch(() => setError("Failed to load raw materials"));
  }, []);

  const createMaterial = async () => {
    try {
      setError("");
      await api.post("/raw-materials", form);
      setForm({ code: "", name: "", stockQuantity: 0 });
      await loadMaterials();
    } catch {
      setError("Failed to create raw material");
    }
  };

  const deleteMaterial = async (id: number) => {
    try {
      setError("");
      await api.delete(`/raw-materials/${id}`);
      await loadMaterials();
    } catch (err: any) {
      // Axios: err.response?.status
      const status = err?.response?.status;

      if (status === 409) {
        const ok = window.confirm(
          "This material is linked to a product. If you delete it, you may break the product recipe links.\n\n" +
            "Do you want to delete it anyway?"
        );

        if (!ok) return;

        try {
          await api.delete(`/raw-materials/${id}?force=true`);
          await loadMaterials();
        } catch {
          setError("Failed to force delete raw material");
        }

        return;
      }

      setError("Failed to delete raw material");
    }
  };

  return (
    <div>
      <h4>Raw Materials</h4>

      {error && <div className="alert alert-danger">{error}</div>}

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
            placeholder="Stock"
            value={form.stockQuantity}
            onChange={(e) =>
              setForm({ ...form, stockQuantity: Number(e.target.value) })
            }
          />
        </div>

        <div className="col-12 col-md-2">
          <button className="btn btn-success w-100" onClick={createMaterial}>
            Add
          </button>
        </div>
      </div>

      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <th style={{ width: 80 }}>ID</th>
            <th style={{ width: 120 }}>Code</th>
            <th>Name</th>
            <th style={{ width: 120 }}>Stock</th>
            <th style={{ width: 110 }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {materials.map((m) => (
            <tr key={m.id}>
              <td>{m.id}</td>
              <td>{m.code}</td>
              <td>{m.name}</td>
              <td>{m.stockQuantity}</td>
              <td>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => deleteMaterial(m.id)}
                  title="Delete"
                >
                  🗑 Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}