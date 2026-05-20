import { useState, useEffect } from "react";
import { getLowStock } from "../api/products";

export default function Header({ title }) {
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    getLowStock()
      .then((r) => setLowStockCount(r.data.data?.length || 0))
      .catch(() => {});
  }, []);

  return (
    <header
      style={{
        background: "#fff",
        borderBottom: "1px solid var(--border)",
        padding: "12px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}
    >
      <h1 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {lowStockCount > 0 && (
          <div
            style={{
              background: "#fef9c3",
              color: "#854d0e",
              padding: "5px 12px",
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            ⚠️ {lowStockCount} sản phẩm sắp hết hàng
          </div>
        )}
        <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
          {new Date().toLocaleDateString("vi-VN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>
    </header>
  );
}
