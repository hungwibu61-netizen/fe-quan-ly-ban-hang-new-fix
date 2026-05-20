import { useState, useEffect } from "react";
import { getOrders, getOrderById, cancelOrder } from "../api/orders";
import Modal from "../components/Modal";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "../components/Toast";
import dayjs from "dayjs";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function Orders() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({});
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [detail, setDetail] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { user } = useAuth();
  const isAdminOrManager = ["admin", "manager"].includes(user?.role);

  const load = (page = 1) =>
    getOrders({ status, startDate, endDate, page, limit: 15 })
      .then((r) => {
        setItems(r.data.data || []);
        pagination(r.data.pagination || {});
      })
      .catch(() => {});

  useEffect(() => {
    load();
  }, [status, startDate, endDate]);

  const openDetail = async (id) => {
    try {
      const r = await getOrderById(id);
      setDetail(r.data.data);
      setModalOpen(true);
    } catch {
      toast.error("Không thể tải chi tiết đơn hàng");
    }
  };

  const handleCancel = async () => {
    if (!detail) return;
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này?")) return;

    try {
      await cancelOrder(detail.id);
      toast.success("Hủy đơn hàng thành công");
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể hủy đơn hàng");
    }
  };

  // Logic kiểm tra đơn hàng đã tạo quá 1 phút chưa (trả về true/false)
  const isOverOneMinute =
    detail && detail.createdAt
      ? dayjs().diff(dayjs(detail.createdAt), "minute") >= 1
      : false;

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2 className="card-title" style={{ margin: 0 }}>
          Lịch sử hóa đơn
        </h2>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ width: 140 }}
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{ width: 140 }}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ width: 150 }}
          >
            <option value="">-- Trạng thái --</option>
            <option value="completed">Thành công</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Mã hóa đơn</th>
            <th>Thời gian</th>
            <th>Khách hàng</th>
            <th>Thu ngân</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.orderCode}</td>
              <td>{dayjs(item.createdAt).format("DD/MM/YYYY HH:mm")}</td>
              <td>{item.customer?.name || "Khách vãng lai"}</td>
              <td>{item.cashier?.name}</td>
              <td style={{ fontWeight: 600 }}>{fmt(item.finalAmount)}</td>
              <td>
                <span
                  className={`badge ${
                    item.status === "completed"
                      ? "badge-success"
                      : "badge-danger"
                  }`}
                >
                  {item.status === "completed" ? "Thành công" : "Đã hủy"}
                </span>
              </td>
              <td>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => openDetail(item.id)}
                >
                  Xem
                </button>
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td
                colSpan="7"
                style={{ textAlign: "center", color: "var(--text-muted)" }}
              >
                Không tìm thấy đơn hàng nào
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {modalOpen && detail && (
        <Modal
          title={`Chi tiết hóa đơn: ${detail.orderCode}`}
          onClose={() => setModalOpen(false)}
          footer={
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
              }}
            >
              <div>
                {detail.status === "completed" && isOverOneMinute && (
                  <span
                    style={{
                      color: "var(--danger)",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    ⚠️ Đơn hàng đã tạo quá 1 phút, không thể hủy.
                  </span>
                )}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn" onClick={() => setModalOpen(false)}>
                  Đóng
                </button>
                {detail.status === "completed" && isAdminOrManager && (
                  <button
                    className="btn btn-danger"
                    onClick={handleCancel}
                    disabled={isOverOneMinute}
                    style={
                      isOverOneMinute
                        ? {
                            backgroundColor: "#cccccc",
                            cursor: "not-allowed",
                            border: "none",
                          }
                        : {}
                    }
                  >
                    Hủy đơn
                  </button>
                )}
              </div>
            </div>
          }
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <strong>Thời gian:</strong>{" "}
              {dayjs(detail.createdAt).format("DD/MM/YYYY HH:mm")}
            </div>
            <div>
              <strong>Thu ngân:</strong> {detail.cashier?.name}
            </div>
            <div>
              <strong>Khách hàng:</strong>{" "}
              {detail.customer?.name || "Khách vãng lai"}
            </div>
            <div>
              <strong>HT thanh toán:</strong>{" "}
              {detail.paymentMethod === "cash"
                ? "Tiền mặt"
                : detail.paymentMethod === "card"
                  ? "Quẹt thẻ"
                  : "Chuyển khoản"}
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <strong>Ghi chú:</strong> {detail.note || "Không có"}
            </div>
          </div>

          <table className="table" style={{ fontSize: 13, marginBottom: 16 }}>
            <thead>
              <tr style={{ background: "var(--bg-light)" }}>
                <th>Sản phẩm</th>
                <th style={{ width: 60, textAlign: "center" }}>SL</th>
                <th style={{ width: 100, textAlign: "right" }}>Đơn giá</th>
                <th style={{ width: 110, textAlign: "right" }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {detail.items?.map((item) => (
                <tr key={item.id}>
                  <td>{item.product?.name}</td>
                  <td style={{ textAlign: "center" }}>{item.quantity}</td>
                  <td style={{ textAlign: "right" }}>{fmt(item.price)}</td>
                  <td
                    style={{
                      textAlign: "right",
                      fontWeight: 600,
                    }}
                  >
                    {fmt(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ borderTop: "2px solid var(--border)", paddingTop: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 6,
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Tạm tính</span>
              <span>{fmt(detail.totalAmount)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 6,
              }}
            >
              <span style={{ color: "var(--danger)" }}>Giảm giá</span>
              <span style={{ color: "var(--danger)" }}>
                -{fmt(detail.discount)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              <span>Thực thu</span>
              <span style={{ color: "var(--success)" }}>
                {fmt(detail.finalAmount)}
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
