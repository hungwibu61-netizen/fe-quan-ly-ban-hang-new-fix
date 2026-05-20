import { useState, useEffect } from "react";
import {
  getStockImports,
  getStockImportById,
  createStockImport,
  completeStockImport, // Import thêm hàm mới
} from "../api/stockImports";
import { getSuppliers } from "../api/suppliers";
import { getProducts } from "../api/products";
import Modal from "../components/Modal";
import { toast } from "../components/Toast";
import dayjs from "dayjs";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function StockImports() {
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    supplierId: "",
    note: "",
    importDate: dayjs().format("YYYY-MM-DD"),
    deliveryDate: "",
    items: [],
  });
  const [prodSearch, setProdSearch] = useState("");
  const [prodResults, setProdResults] = useState([]);

  const load = () =>
    getStockImports()
      .then((r) => setItems(r.data.data || []))
      .catch(() => {});

  useEffect(() => {
    load();
    getSuppliers()
      .then((r) => setSuppliers(r.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!prodSearch) {
      setProdResults([]);
      return;
    }
    getProducts({ search: prodSearch, limit: 5 })
      .then((r) => setProdResults(r.data.data || []))
      .catch(() => {});
  }, [prodSearch]);

  const handleAddItem = (p) => {
    if (form.items.some((i) => i.productId === p.id)) {
      return toast.error("Sản phẩm này đã có trong danh sách");
    }
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: p.id,
          productName: p.name,
          quantity: 1,
          costPrice: p.costPrice || 0,
        },
      ],
    }));
    setProdSearch("");
  };

  const handleRemoveItem = (index) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleItemChange = (index, field, value) => {
    setForm((prev) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const handleCreate = async () => {
    if (!form.supplierId) return toast.error("Chọn nhà cung cấp");
    if (!form.importDate) return toast.error("Chọn ngày nhập hàng");
    if (form.items.length === 0) return toast.error("Thêm ít nhất 1 sản phẩm");
    setLoading(true);
    try {
      await createStockImport(form);
      toast.success("Nhập hàng thành công");
      setModal(false);
      setForm({
        supplierId: "",
        note: "",
        importDate: dayjs().format("YYYY-MM-DD"),
        deliveryDate: "",
        items: [],
      });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (id) => {
    getStockImportById(id)
      .then((r) => {
        setDetail(r.data.data);
        setDetailModal(true);
      })
      .catch(() => toast.error("Không thể tải chi tiết phiếu nhập"));
  };

  // Hàm xử lý khi bấm nút "Nhập kho"
  const handleComplete = async (id) => {
    if (
      !window.confirm(
        "Bạn có chắc chắn hàng đã về kho và muốn xác nhận nhập kho thực tế?",
      )
    )
      return;
    try {
      await completeStockImport(id);
      toast.success("Xác nhận phiếu và cộng kho thành công!");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const totalBill = form.items.reduce(
    (sum, i) => sum + (i.quantity || 0) * (i.costPrice || 0),
    0,
  );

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
          Quản lý nhập hàng
        </h2>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          + Tạo phiếu nhập
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Mã phiếu</th>
            <th>Nhà cung cấp</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th>Ngày nhập</th>
            <th>Ngày giao</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td>{s.importCode}</td>
              <td>{s.supplier?.name}</td>
              <td>{fmt(s.totalAmount)}</td>
              <td>
                <span
                  className={`badge ${
                    s.status === "completed" ? "badge-success" : "badge-warning"
                  }`}
                >
                  {s.status === "completed" ? "Đã nhập kho" : "Chờ giao hàng"}
                </span>
              </td>
              <td>{dayjs(s.importDate).format("DD/MM/YYYY")}</td>
              <td>
                {s.deliveryDate
                  ? dayjs(s.deliveryDate).format("DD/MM/YYYY")
                  : "Giao ngay"}
              </td>
              <td>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    className="btn btn-sm"
                    onClick={() => handleView(s.id)}
                  >
                    Xem
                  </button>
                  {s.status === "pending" && (
                    <button
                      className="btn btn-sm btn-primary"
                      style={{
                        padding: "4px 8px",
                        fontSize: 12,
                        backgroundColor: "#28a745",
                        borderColor: "#28a745",
                      }}
                      onClick={() => handleComplete(s.id)}
                    >
                      Nhập kho
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {modal && (
        <Modal
          title="Tạo phiếu nhập hàng"
          onClose={() => setModal(false)}
          footer={
            <div style={{ display: "flex", justifyContent: "end", gap: 10 }}>
              <button
                className="btn"
                style={{ background: "var(--border)" }}
                onClick={() => setModal(false)}
                disabled={loading}
              >
                Hủy
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreate}
                disabled={loading}
              >
                {loading ? "Đang xử lý..." : "Nhập hàng"}
              </button>
            </div>
          }
        >
          <div className="form-group">
            <label>Nhà cung cấp *</label>
            <select
              value={form.supplierId}
              onChange={(e) =>
                setForm((p) => ({ ...p, supplierId: e.target.value }))
              }
            >
              <option value="">-- Chọn nhà cung cấp --</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
              marginBottom: 14,
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Ngày nhập hàng *</label>
              <input
                type="date"
                value={form.importDate}
                onChange={(e) => {
                  const newImportDate = e.target.value;
                  setForm((p) => {
                    const isInvalid =
                      p.deliveryDate &&
                      (dayjs(p.deliveryDate).isBefore(dayjs(newImportDate)) ||
                        dayjs(p.deliveryDate).isSame(
                          dayjs(newImportDate),
                          "day",
                        ));
                    return {
                      ...p,
                      importDate: newImportDate,
                      deliveryDate: isInvalid ? "" : p.deliveryDate,
                    };
                  });
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Ngày giao đến nơi</label>
              <input
                type="date"
                value={form.deliveryDate}
                min={
                  form.importDate
                    ? dayjs(form.importDate).add(1, "day").format("YYYY-MM-DD")
                    : ""
                }
                onChange={(e) =>
                  setForm((p) => ({ ...p, deliveryDate: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label>Ghi chú</label>
            <textarea
              rows="2"
              value={form.note}
              onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="Nhập ghi chú nếu có..."
            ></textarea>
          </div>

          <div
            className="form-group"
            style={{ position: "relative", marginBottom: 16 }}
          >
            <label>Tìm sản phẩm muốn nhập</label>
            <input
              type="text"
              value={prodSearch}
              onChange={(e) => setProdSearch(e.target.value)}
              placeholder="Gõ tên sản phẩm cần tìm..."
            />
            {prodResults.length > 0 && (
              <div className="search-results-dropdown">
                {prodResults.map((p) => (
                  <div
                    key={p.id}
                    className="search-item"
                    onClick={() => handleAddItem(p)}
                  >
                    <span>{p.name}</span>
                    <span style={{ color: "var(--text-muted)", fontSize: 12 }}>
                      Tồn: {p.stock}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <h4 style={{ margin: "16px 0 8px 0" }}>Danh sách sản phẩm nhập</h4>
          <table className="table" style={{ fontSize: 13 }}>
            <thead>
              <tr style={{ background: "var(--bg-light)" }}>
                <th style={{ padding: "8px 12px" }}>Tên sản phẩm</th>
                <th style={{ padding: "8px 12px", width: 80 }}>SL</th>
                <th style={{ padding: "8px 12px", width: 120 }}>Giá nhập</th>
                <th style={{ padding: "8px 12px", width: 120 }}>Thành tiền</th>
                <th style={{ padding: "8px 12px", width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {form.items.map((item, idx) => (
                <tr key={idx}>
                  <td style={{ padding: "6px 12px" }}>{item.productName}</td>
                  <td style={{ padding: "6px 4px" }}>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(
                          idx,
                          "quantity",
                          parseInt(e.target.value) || 1,
                        )
                      }
                      style={{ padding: "4px 8px", textAlign: "center" }}
                    />
                  </td>
                  <td style={{ padding: "6px 4px" }}>
                    <input
                      type="number"
                      min="0"
                      value={item.costPrice}
                      onChange={(e) =>
                        handleItemChange(
                          idx,
                          "costPrice",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                      style={{ padding: "4px 8px" }}
                    />
                  </td>
                  <td style={{ padding: "6px 12px", fontWeight: 600 }}>
                    {fmt(item.quantity * item.costPrice)}
                  </td>
                  <td style={{ padding: "6px 4px", textAlign: "center" }}>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "red",
                        cursor: "pointer",
                        fontSize: 16,
                      }}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
              {form.items.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={{
                      textAlign: "center",
                      color: "var(--text-muted)",
                      padding: 16,
                    }}
                  >
                    Chưa chọn sản phẩm nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div
            style={{
              textAlign: "right",
              fontWeight: 700,
              fontSize: 16,
              marginTop: 12,
            }}
          >
            Tổng hóa đơn:{" "}
            <span style={{ color: "var(--primary)" }}>{fmt(totalBill)}</span>
          </div>
        </Modal>
      )}

      {detailModal && detail && (
        <Modal
          title="Chi tiết phiếu nhập hàng"
          onClose={() => setDetailModal(false)}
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
              <strong>Mã phiếu:</strong> {detail.importCode}
            </div>
            <div>
              <strong>Nhà cung cấp:</strong> {detail.supplier?.name}
            </div>
            <div>
              <strong>Ngày nhập:</strong>{" "}
              {dayjs(detail.importDate).format("DD/MM/YYYY")}
            </div>
            <div>
              <strong>Ngày giao hàng:</strong>{" "}
              {detail.deliveryDate
                ? dayjs(detail.deliveryDate).format("DD/MM/YYYY")
                : "Giao ngay"}
            </div>
            <div>
              <strong>Trạng thái:</strong>{" "}
              <span
                className={`badge ${
                  detail.status === "completed"
                    ? "badge-success"
                    : "badge-warning"
                }`}
              >
                {detail.status === "completed"
                  ? "Đã nhập kho"
                  : "Chờ giao hàng"}
              </span>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <strong>Ghi chú:</strong> {detail.note || "Không có"}
            </div>
          </div>

          <table className="table" style={{ fontSize: 13, marginTop: 12 }}>
            <thead>
              <tr style={{ background: "var(--bg-light)" }}>
                <th style={{ padding: "8px 12px" }}>Tên sản phẩm</th>
                <th
                  style={{ padding: "8px 12px", width: 60, textAlign: "right" }}
                >
                  SL
                </th>
                <th
                  style={{
                    padding: "8px 12px",
                    width: 110,
                    textAlign: "right",
                  }}
                >
                  Giá nhập
                </th>
                <th
                  style={{
                    padding: "8px 12px",
                    width: 120,
                    textAlign: "right",
                  }}
                >
                  Thành tiền
                </th>
              </tr>
            </thead>
            <tbody>
              {detail.items?.map((i) => (
                <tr key={i.id} style={{ borderTop: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 12px" }}>{i.product?.name}</td>
                  <td style={{ padding: "8px 12px", textAlign: "right" }}>
                    {i.quantity}
                  </td>
                  <td style={{ padding: "8px 12px", textAlign: "right" }}>
                    {fmt(i.costPrice)}
                  </td>
                  <td
                    style={{
                      padding: "8px 12px",
                      textAlign: "right",
                      fontWeight: 700,
                    }}
                  >
                    {fmt(i.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div
            style={{
              textAlign: "right",
              fontWeight: 700,
              fontSize: 16,
              marginTop: 12,
              paddingTop: 12,
              borderTop: "2px solid var(--border)",
            }}
          >
            Tổng cộng:{" "}
            <span style={{ color: "var(--primary)" }}>
              {fmt(detail.totalAmount)}
            </span>
          </div>
        </Modal>
      )}
    </div>
  );
}
