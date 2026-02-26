import { useEffect, useState } from "react";
import api from "../api";

type SuggestionItem = {
  productId: number;
  productCode: string;
  productName: string;
  unitPrice: number;
  possibleQuantity: number;
  totalValue: number;
};

type SuggestionResponse = {
  items: SuggestionItem[];
  totalValue: number;
};

export default function Production() {
  const [data, setData] = useState<SuggestionResponse | null>(null);
  const [error, setError] = useState("");

  const loadSuggestion = async () => {
    try {
      setError("");
      const res = await api.get("/production/suggestion");
      setData(res.data);
    } catch (e) {
      setError("Failed to load production suggestion");
      setData(null);
    }
  };

  useEffect(() => {
    loadSuggestion();
  }, []);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="m-0">Production Suggestion</h4>
        <button className="btn btn-dark" onClick={loadSuggestion}>
          Refresh
        </button>
      </div>

      <div className="text-muted mb-3">
        The system calculates how many units can be produced with current raw
        material stock, prioritizing higher value products.
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {!data && !error && (
        <div className="text-muted">Loading suggestion...</div>
      )}

      {data && (
        <>
          <table className="table table-striped">
            <thead>
              <tr>
                <th style={{ width: 90 }}>Product ID</th>
                <th style={{ width: 120 }}>Code</th>
                <th>Name</th>
                <th style={{ width: 130 }}>Unit Price</th>
                <th style={{ width: 170 }}>Possible Quantity</th>
                <th style={{ width: 140 }}>Total Value</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted">
                    No production possible with current stock (or no recipes
                    linked yet).
                  </td>
                </tr>
              ) : (
                data.items.map((it) => (
                  <tr key={it.productId}>
                    <td>{it.productId}</td>
                    <td>{it.productCode}</td>
                    <td>{it.productName}</td>
                    <td>{it.unitPrice}</td>
                    <td>{it.possibleQuantity}</td>
                    <td>{it.totalValue}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="alert alert-success d-flex justify-content-between">
            <strong>Total value</strong>
            <span>{data.totalValue}</span>
          </div>
        </>
      )}
    </div>
  );
}