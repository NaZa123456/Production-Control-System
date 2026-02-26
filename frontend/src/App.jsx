import { useState } from "react";
import Products from "./pages/Products";
import RawMaterials from "./pages/RawMaterials";
import Production from "./pages/Production";

function App() {
  const [page, setPage] = useState("products");

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Production Control System</h2>

      {/* NAV */}
      <div className="mb-3">
        <button
          className="btn btn-primary me-2"
          onClick={() => setPage("products")}
        >
          Products
        </button>

        <button
          className="btn btn-success me-2"
          onClick={() => setPage("materials")}
        >
          Raw Materials
        </button>

        <button
          className="btn btn-dark"
          onClick={() => setPage("production")}
        >
          Production Suggestion
        </button>
      </div>

      {/* PAGES */}
      {page === "products" && <Products />}
      {page === "materials" && <RawMaterials />}
      {page === "production" && <Production />}
    </div>
  );
}

export default App; 