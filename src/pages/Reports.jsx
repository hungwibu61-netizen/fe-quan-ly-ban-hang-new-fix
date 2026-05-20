import { useState, useEffect } from "react";
import {
  getRevenueByDay,
  getRevenueByMonth,
  getTopProducts,
  getInventorySummary,
} from "../api/reports";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import dayjs from "dayjs";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function Reports() {
  const [tab, setTab] = useState("day");
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [month, setMonth] = useState(dayjs().format("YYYY-MM"));
  const [startDate, setStartDate] = useState(
    dayjs().startOf("month").format("YYYY-MM-DD"),
  );
  const [endDate, setEndDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [dayData, setDayData] = useState(null);
  const [monthData, setMonthData] = useState([]);
  const [topData, setTopData] = useState([]);
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    if (tab === "day")
      getRevenueByDay(date)
        .then((r) => setDayData(r.data.data?.[0]))
        .catch(() => {});
    if (tab === "month")
      getRevenueByMonth(month)
        .then((r) => setMonthData(r.data.data || []))
        .catch(() => {});
    if (tab === "products")
      getTopProducts(startDate, endDate)
        .then((r) => setTopData(r.data.data || []))
        .catch(() => {});
    if (tab === "inventory")
      getInventorySummary()
        .then((r) => setInventory(r.data.data || []))
        .catch(() => {});
  }, [tab, date, month, startDate, endDate]);

  const tabs = [
    { key: "day", label: "📅 Theo ngày" },
    { key: "month", label: "📆 Theo tháng" },
    { key: "products", label: "🏆 Bán chạy" },
    { key: "inventory", label: "📦 Tồn kho" },
  ];

  return (
    <div>
      <div className="page-header">
        <span className="page-title">📈 Báo cáo</span>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`btn ${tab === t.key ? "btn-primary" : "btn-outline"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Doanh thu ngày */}
      {tab === "day" && (
        <div>
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 20,
              alignItems: "center",
            }}
          >
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ width: 180 }}
            />
          </div>
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Tổng đơn hàng</div>
              <div className="stat-value" style={{ color: "var(--primary)" }}>
                {dayData?.totalOrders || 0}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Doanh thu</div>
              <div className="stat-value" style={{ color: "var(--success)" }}>
                {fmt(dayData?.totalRevenue)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Tổng giảm giá</div>
              <div className="stat-value" style={{ color: "var(--warning)" }}>
                {fmt(dayData?.totalDiscount)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Trung bình/đơn</div>
              <div className="stat-value" style={{ fontSize: 18 }}>
                {dayData?.totalOrders > 0
                  ? fmt(dayData.totalRevenue / dayData.totalOrders)
                  : "—"}
              </div>
            </div>
          </div>
          {!dayData?.totalOrders && (
            <div
              className="card"
              style={{
                textAlign: "center",
                padding: 40,
                color: "var(--text-muted)",
              }}
            >
              Không có đơn hàng nào trong ngày này
            </div>
          )}
        </div>
      )}

      {/* Doanh thu tháng */}
      {tab === "month" && (
        <div>
          <div style={{ marginBottom: 20 }}>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              style={{ width: 180 }}
            />
          </div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
              Doanh thu theo ngày trong tháng
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => dayjs(d).format("DD/MM")}
                  fontSize={11}
                />
                <YAxis
                  tickFormatter={(v) => (v / 1000000).toFixed(1) + "M"}
                  fontSize={11}
                />
                <Tooltip
                  formatter={(v) => [fmt(v), "Doanh thu"]}
                  labelFormatter={(d) => dayjs(d).format("DD/MM/YYYY")}
                />
                <Bar
                  dataKey="totalRevenue"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
            {monthData.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  color: "var(--text-muted)",
                  padding: 24,
                }}
              >
                Không có dữ liệu
              </div>
            )}
          </div>
        </div>
      )}

      {/* Top sản phẩm */}
      {tab === "products" && (
        <div>
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 20,
              alignItems: "flex-end",
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Từ ngày</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Đến ngày</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
              🏆 Top sản phẩm bán chạy
            </h3>
            {topData.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Sản phẩm</th>
                      <th className="text-right">Số lượng bán</th>
                      <th className="text-right">Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topData.map((p, i) => (
                      <tr key={p.productId}>
                        <td>
                          <span
                            style={{
                              fontWeight: 700,
                              color:
                                i < 3
                                  ? ["#f59e0b", "#9ca3af", "#b45309"][i]
                                  : "var(--text-muted)",
                            }}
                          >
                            {i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}
                          </span>
                        </td>
                        <td style={{ fontWeight: 600 }}>
                          {p["product.name"] || p.product?.name}
                        </td>
                        <td className="text-right">
                          {Number(p.totalQuantity).toLocaleString()}
                        </td>
                        <td
                          className="text-right"
                          style={{ fontWeight: 700, color: "var(--success)" }}
                        >
                          {fmt(p.totalRevenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div
                style={{
                  textAlign: "center",
                  color: "var(--text-muted)",
                  padding: 32,
                }}
              >
                Không có dữ liệu trong khoảng thời gian này
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tồn kho */}
      {tab === "inventory" && (
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
            📦 Tổng hợp tồn kho
          </h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Mã vạch</th>
                  <th>Danh mục</th>
                  <th className="text-right">Tồn kho</th>
                  <th className="text-right">Tối thiểu</th>
                  <th className="text-right">Giá nhập</th>
                  <th className="text-right">Giá bán</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td
                      style={{
                        fontFamily: "monospace",
                        fontSize: 12,
                        color: "var(--text-muted)",
                      }}
                    >
                      {p.barcode || "—"}
                    </td>
                    <td>{p.category?.name || "—"}</td>
                    <td className="text-right">
                      <span
                        className={`badge ${p.stock <= p.minStock ? "badge-danger" : p.stock <= p.minStock * 2 ? "badge-warning" : "badge-success"}`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td
                      className="text-right"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {p.minStock}
                    </td>
                    <td className="text-right">{fmt(p.costPrice)}</td>
                    <td className="text-right" style={{ fontWeight: 700 }}>
                      {fmt(p.sellPrice)}
                    </td>
                  </tr>
                ))}
                {inventory.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        textAlign: "center",
                        color: "var(--text-muted)",
                        padding: 32,
                      }}
                    >
                      Không có dữ liệu
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
