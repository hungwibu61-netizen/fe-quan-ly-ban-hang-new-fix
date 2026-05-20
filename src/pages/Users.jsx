import { useState, useEffect } from "react";
import api from "../api/axios";
import Modal from "../components/Modal";
import { toast } from "../components/Toast";
import dayjs from "dayjs";

const getUsers = () => api.get("/users");
const updateUser = (id, data) => api.put(`/users/${id}`, data);
const deleteUser = (id) => api.delete(`/users/${id}`);

const ROLES = ["admin", "manager", "cashier"];
const roleBadge = {
  admin: "badge-danger",
  manager: "badge-warning",
  cashier: "badge-info",
};
const roleLabel = {
  admin: "👑 Admin",
  manager: "🧑‍💼 Manager",
  cashier: "💁 Cashier",
};

export default function Users() {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    role: "cashier",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);

  const load = () =>
    getUsers()
      .then((r) => setItems(r.data.data || []))
      .catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const openEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name, role: u.role, isActive: u.isActive });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUser(editing.id, form);
      toast.success("Cập nhật thành công");
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Vô hiệu hóa tài khoản này?")) return;
    try {
      await deleteUser(id);
      toast.success("Đã vô hiệu hóa");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể xóa");
    }
  };

  return (
    <div>
      <div className="page-header">
        <span className="page-title">👤 Nhân viên ({items.length})</span>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Nhân viên tự đăng ký tại trang Đăng ký
        </span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Username</th>
                <th>Vai trò</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td
                    style={{
                      fontFamily: "monospace",
                      color: "var(--text-muted)",
                    }}
                  >
                    {u.username}
                  </td>
                  <td>
                    <span className={`badge ${roleBadge[u.role]}`}>
                      {roleLabel[u.role]}
                    </span>
                  </td>
                  <td style={{ color: "var(--text-muted)", fontSize: 13 }}>
                    {dayjs(u.createdAt).format("DD/MM/YYYY")}
                  </td>
                  <td>
                    <span
                      className={`badge ${u.isActive ? "badge-success" : "badge-danger"}`}
                    >
                      {u.isActive ? "Hoạt động" : "Đã khóa"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => openEdit(u)}
                      >
                        ✏️ Sửa role
                      </button>
                      {u.isActive && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(u.id)}
                        >
                          🔒 Khóa
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      color: "var(--text-muted)",
                      padding: 32,
                    }}
                  >
                    Chưa có nhân viên
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && editing && (
        <Modal
          title={`Sửa tài khoản — ${editing.username}`}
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
            <label>Họ tên</label>
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>Vai trò</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabel[r]}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Trạng thái</label>
            <select
              value={form.isActive}
              onChange={(e) =>
                setForm((p) => ({ ...p, isActive: e.target.value === "true" }))
              }
            >
              <option value="true">Hoạt động</option>
              <option value="false">Khóa tài khoản</option>
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
