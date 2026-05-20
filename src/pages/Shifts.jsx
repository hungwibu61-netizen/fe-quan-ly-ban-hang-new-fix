import { useState, useEffect } from "react";
import {
  openShift,
  closeShift,
  getCurrentShift,
  getShiftHistory,
} from "../api/shifts";
import { toast } from "../components/Toast";
import dayjs from "dayjs";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function Shifts() {
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [opening, setOpening] = useState("");
  const [closing, setClosing] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => {
    getCurrentShift()
      .then((r) => setCurrent(r.data.data))
      .catch(() => setCurrent(null));
    getShiftHistory()
      .then((r) => setHistory(r.data.data || []))
      .catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const handleOpen = async () => {
    if (!opening) return toast.error("Nhập tiền đầu ca");
    setLoading(true);
    try {
      await openShift({ openingCash: +opening });
      toast.success("Mở ca thành công");
      setOpening("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi mở ca");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    if (!closing) return toast.error("Nhập tiền cuối ca");
    if (!confirm("Xác nhận đóng ca?")) return;
    setLoading(true);
    try {
      await closeShift({ closingCash: +closing, note });
      toast.success("Đóng ca thành công");
      setClosing("");
      setNote("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi đóng ca");
    } finally {
      setLoading(false);
    }
  };

  const diff = current
    ? (+closing || 0) -
      (parseFloat(current.openingCash) + parseFloat(current.totalRevenue || 0))
    : 0;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Ca hiện tại */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
          🕐 Ca làm việc hiện tại
        </h3>
        {current ? (
          <div>
            <div className="stats-row" style={{ marginBottom: 16 }}>
              <div className="stat-card">
                <div className="stat-label">Mở ca lúc</div>
                <div style={{ fontWeight: 700, marginTop: 4 }}>
                  {dayjs(current.openTime).format("HH:mm DD/MM")}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Tiền đầu ca</div>
                <div className="stat-value" style={{ fontSize: 18 }}>
                  {fmt(current.openingCash)}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Doanh thu trong ca</div>
                <div
                  className="stat-value"
                  style={{ fontSize: 18, color: "var(--success)" }}
                >
                  {fmt(current.totalRevenue)}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Số đơn trong ca</div>
                <div
                  className="stat-value"
                  style={{ fontSize: 18, color: "var(--primary)" }}
                >
                  {current.totalOrders || 0}
                </div>
              </div>
            </div>

            {/* Đóng ca */}
            <div
              style={{ background: "#fef9c3", borderRadius: 10, padding: 16 }}
            >
              <h4
                style={{ fontWeight: 700, marginBottom: 12, color: "#854d0e" }}
              >
                Đóng ca
              </h4>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Tiền thực tế trong két *</label>
                  <input
                    type="number"
                    value={closing}
                    onChange={(e) => setClosing(e.target.value)}
                    placeholder="Nhập số tiền..."
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Ghi chú</label>
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ghi chú ca làm..."
                  />
                </div>
              </div>
              {closing && (
                <div
                  style={{
                    marginBottom: 12,
                    fontWeight: 600,
                    color: diff >= 0 ? "var(--success)" : "var(--danger)",
                  }}
                >
                  {diff >= 0 ? "✅ Dư" : "❌ Thiếu"}: {fmt(Math.abs(diff))}
                  <span
                    style={{
                      color: "var(--text-muted)",
                      fontWeight: 400,
                      fontSize: 12,
                      marginLeft: 8,
                    }}
                  >
                    (Tiền mặt kỳ vọng:{" "}
                    {fmt(
                      parseFloat(current.openingCash) +
                        parseFloat(current.totalRevenue || 0),
                    )}
                    )
                  </span>
                </div>
              )}
              <button
                className="btn btn-danger"
                onClick={handleClose}
                disabled={loading}
              >
                {loading ? "Đang xử lý..." : "🔒 Đóng ca"}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>
              Chưa có ca nào đang mở.
            </p>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
              <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                <label>Tiền đầu ca (đ) *</label>
                <input
                  type="number"
                  value={opening}
                  onChange={(e) => setOpening(e.target.value)}
                  placeholder="VD: 500000"
                />
              </div>
              <button
                className="btn btn-success"
                onClick={handleOpen}
                disabled={loading}
              >
                {loading ? "Đang mở..." : "🔓 Mở ca"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lịch sử ca */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
          📅 Lịch sử ca làm việc
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mở ca</th>
                <th>Đóng ca</th>
                <th>Tiền đầu ca</th>
                <th>Doanh thu</th>
                <th>Tiền thực tế</th>
                <th>Chênh lệch</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {history.map((s) => {
                const chenhLech =
                  s.closingCash != null ? s.closingCash - s.expectedCash : null;
                return (
                  <tr key={s.id}>
                    <td>{dayjs(s.openTime).format("HH:mm DD/MM")}</td>
                    <td>
                      {s.closeTime
                        ? dayjs(s.closeTime).format("HH:mm DD/MM")
                        : "—"}
                    </td>
                    <td>{fmt(s.openingCash)}</td>
                    <td style={{ color: "var(--success)", fontWeight: 600 }}>
                      {fmt(s.totalRevenue)}
                    </td>
                    <td>{s.closingCash != null ? fmt(s.closingCash) : "—"}</td>
                    <td>
                      {chenhLech != null ? (
                        <span
                          style={{
                            color:
                              chenhLech >= 0
                                ? "var(--success)"
                                : "var(--danger)",
                            fontWeight: 600,
                          }}
                        >
                          {chenhLech >= 0 ? "+" : ""}
                          {fmt(chenhLech)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${s.status === "open" ? "badge-warning" : "badge-success"}`}
                      >
                        {s.status === "open" ? "Đang mở" : "Đã đóng"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {history.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      color: "var(--text-muted)",
                      padding: 24,
                    }}
                  >
                    Chưa có lịch sử ca
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
