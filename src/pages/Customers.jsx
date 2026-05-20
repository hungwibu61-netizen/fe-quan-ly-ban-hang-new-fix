import { useState, useEffect } from "react";
import { getCustomers, createCustomer, updateCustomer } from "../api/customers";
import Modal from "../components/Modal";
import { toast } from "../components/Toast";

const empty = { name: "", phone: "", email: "" };

export default function Customers() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({});

  const load = (page = 1) =>
    getCustomers({ search, page, limit: 15 })
      .then((r) => {
        setItems(r.data.data || []);
        setPagination(r.data.pagination || {});
      })
      .catch(() => {});

  useEffect(() => {
    load();
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setModal(true);
  };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone || "", email: c.email || "" });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await updateCustomer(editing.id, form);
        toast.success("Cập nhật thành công");
      } else {
        await createCustomer(form);
        toast.success("Thêm khách hàng thành công");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  return (
    <div>
      <div className="page-header">
        <span className="page-title">
          👥 Khách hàng ({pagination.total || 0})
        </span>
        <button className="btn btn-primary" onClick={openCreate}>
          + Thêm khách hàng
        </button>
      </div>

      <div className="search-bar">
        <input
          placeholder="🔍 Tìm theo tên, số điện thoại..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tên khách hàng</th>
                <th>Điện thoại</th>
                <th>Email</th>
                <th className="text-right">Điểm tích lũy</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td>{c.phone || "—"}</td>
                  <td style={{ color: "var(--text-muted)" }}>
                    {c.email || "—"}
                  </td>
                  <td className="text-right">
                    <span className="badge badge-info">
                      {c.point || 0} điểm
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => openEdit(c)}
                    >
                      ✏️ Sửa
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: "center",
                      color: "var(--text-muted)",
                      padding: 32,
                    }}
                  >
                    Chưa có khách hàng
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        {pagination.totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 8,
              marginTop: 16,
            }}
          >
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
              (p) => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === pagination.page ? "btn-primary" : "btn-outline"}`}
                  onClick={() => load(p)}
                >
                  {p}
                </button>
              ),
            )}
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title={editing ? "Sửa khách hàng" : "Thêm khách hàng"}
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
            <label>Họ tên *</label>
            <input value={form.name} onChange={set("name")} required />
          </div>
          <div className="form-group">
            <label>Số điện thoại</label>
            <input
              value={form.phone}
              onChange={set("phone")}
              placeholder="0912345678"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set("email")} />
          </div>
        </Modal>
      )}
    </div>
  );
}
