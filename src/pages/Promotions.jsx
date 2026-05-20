import { useState, useEffect } from "react";
import { getAll, create, update } from "../api/promotions";
import Modal from "../components/Modal";
import { toast } from "../components/Toast";
import dayjs from "dayjs";

import api from "../api/axios";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";
const empty = {
  name: "",
  type: "percent",
  value: "",
  minOrderAmount: 0,
  maxDiscount: "",
  startDate: "",
  endDate: "",
  description: "",
};

export default function Promotions() {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const load = () =>
    getAll()
      .then((r) => setItems(r.data.data || []))
      .catch(() => {});

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setModal(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      ...p,
      startDate: p.startDate?.slice(0, 10),
      endDate: p.endDate?.slice(0, 10),
    });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        // Dùng update thay vì updatePromotion
        await update(editing.id, form);
        toast.success("Cập nhật thành công");
      } else {
        // Dùng create thay vì createPromotion
        await create(form);
        toast.success("Tạo khuyến mãi thành công");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const isExpired = (p) => new Date(p.endDate) < new Date();
  const isActive = (p) =>
    p.isActive && !isExpired(p) && new Date(p.startDate) <= new Date();

  return (
    <div>
      <div className="page-header">
        <span className="page-title">🎁 Khuyến mãi ({items.length})</span>
        <button className="btn btn-primary" onClick={openCreate}>
          + Tạo khuyến mãi
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tên chương trình</th>
                <th>Loại</th>
                <th>Giá trị</th>
                <th>Đơn tối thiểu</th>
                <th>Thời gian</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>
                    <span className="badge badge-info">
                      {p.type === "percent" ? "Phần trăm" : "Số tiền"}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: "var(--danger)" }}>
                    {p.type === "percent" ? `${p.value}%` : fmt(p.value)}
                  </td>
                  <td>{fmt(p.minOrderAmount)}</td>
                  <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {dayjs(p.startDate).format("DD/MM")} →{" "}
                    {dayjs(p.endDate).format("DD/MM/YYYY")}
                  </td>
                  <td>
                    <span
                      className={`badge ${isActive(p) ? "badge-success" : isExpired(p) ? "badge-danger" : "badge-warning"}`}
                    >
                      {isActive(p)
                        ? "Đang diễn ra"
                        : isExpired(p)
                          ? "Hết hạn"
                          : "Chưa bắt đầu"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => openEdit(p)}
                    >
                      ✏️
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      color: "var(--text-muted)",
                      padding: 32,
                    }}
                  >
                    Chưa có khuyến mãi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title={editing ? "Sửa khuyến mãi" : "Tạo khuyến mãi"}
          onClose={() => setModal(false)}
          footer={
            <>
              <button
                className="btn btn-outline"
                onClick={() => setModal(false)}
              >
                Hủy
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? "Đang lưu..." : "Lưu"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label>Tên chương trình *</label>
            <input value={form.name} onChange={set("name")} required />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Loại giảm giá *</label>
              <select value={form.type} onChange={set("type")}>
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Số tiền cố định</option>
              </select>
            </div>
            <div className="form-group">
              <label>
                {form.type === "percent" ? "Giảm (%)" : "Giảm (đ)"} *
              </label>
              <input
                type="number"
                value={form.value}
                onChange={set("value")}
                required
              />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Đơn tối thiểu (đ)</label>
              <input
                type="number"
                value={form.minOrderAmount}
                onChange={set("minOrderAmount")}
              />
            </div>
            <div className="form-group">
              <label>Giảm tối đa (đ)</label>
              <input
                type="number"
                value={form.maxDiscount}
                onChange={set("maxDiscount")}
                placeholder="Không giới hạn"
              />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Ngày bắt đầu *</label>
              <input
                type="date"
                value={form.startDate}
                onChange={set("startDate")}
                required
              />
            </div>
            <div className="form-group">
              <label>Ngày kết thúc *</label>
              <input
                type="date"
                value={form.endDate}
                onChange={set("endDate")}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <textarea
              value={form.description}
              onChange={set("description")}
              rows={2}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
