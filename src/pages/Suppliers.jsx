import { useState, useEffect } from "react";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../api/suppliers";
import Modal from "../components/Modal";
import { toast } from "../components/Toast";

const empty = {
  name: "",
  phone: "",
  email: "",
  address: "",
  taxCode: "",
  contactPerson: "",
};

export default function Suppliers() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const load = () =>
    getSuppliers({ search })
      .then((r) => setItems(r.data.data || []))
      .catch(() => {});
  useEffect(() => {
    load();
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setModal(true);
  };
  const openEdit = (s) => {
    setEditing(s);
    setForm(s);
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await updateSupplier(editing.id, form);
        toast.success("Cập nhật thành công");
      } else {
        await createSupplier(form);
        toast.success("Thêm nhà cung cấp thành công");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Xóa nhà cung cấp này?")) return;
    try {
      await deleteSupplier(id);
      toast.success("Đã xóa");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể xóa");
    }
  };

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  return (
    <div>
      <div className="page-header">
        <span className="page-title">🏭 Nhà cung cấp</span>
        <button className="btn btn-primary" onClick={openCreate}>
          + Thêm NCC
        </button>
      </div>
      <div className="search-bar">
        <input
          placeholder="🔍 Tìm nhà cung cấp..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tên NCC</th>
                <th>Người LH</th>
                <th>Điện thoại</th>
                <th>Email</th>
                <th>Địa chỉ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.contactPerson || "—"}</td>
                  <td>{s.phone || "—"}</td>
                  <td>{s.email || "—"}</td>
                  <td style={{ color: "var(--text-muted)" }}>
                    {s.address || "—"}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => openEdit(s)}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(s.id)}
                      >
                        🗑️
                      </button>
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
                    Chưa có nhà cung cấp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <Modal
          title={editing ? "Sửa NCC" : "Thêm nhà cung cấp"}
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
            <label>Tên nhà cung cấp *</label>
            <input value={form.name} onChange={set("name")} required />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Người liên hệ</label>
              <input
                value={form.contactPerson}
                onChange={set("contactPerson")}
              />
            </div>
            <div className="form-group">
              <label>Điện thoại</label>
              <input value={form.phone} onChange={set("phone")} />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={set("email")} />
            </div>
            <div className="form-group">
              <label>Mã số thuế</label>
              <input value={form.taxCode} onChange={set("taxCode")} />
            </div>
          </div>
          <div className="form-group">
            <label>Địa chỉ</label>
            <textarea value={form.address} onChange={set("address")} rows={2} />
          </div>
        </Modal>
      )}
    </div>
  );
}
