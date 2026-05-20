import { useState, useEffect } from "react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../api/products";
import { getCategories } from "../api/categories";
import Modal from "../components/Modal";
import { toast } from "../components/Toast";

const empty = {
  name: "",
  barcode: "",
  categoryId: "",
  costPrice: "",
  sellPrice: "",
  stock: "",
  minStock: 5,
  unit: "",
};
const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function Products() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1 });

  const load = (page = 1) => {
    getProducts({ search, categoryId: catFilter, page, limit: 15 })
      .then((r) => {
        setItems(r.data.data || []);
        setPagination(r.data.pagination || {});
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [search, catFilter]);
  useEffect(() => {
    getCategories()
      .then((r) => {
        // Thử lấy r.data.data trước, nếu không có thì lấy thẳng r.data
        const data = r.data.data || r.data;
        setCats(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Lỗi lấy danh mục:", err);
      });
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setModal(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...p, categoryId: p.categoryId || "" });
    setModal(true);
  };

  // const handleSave = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);

  //   try {
  //     if (editing) {
  //       await updateProduct(editing.id, form);
  //       toast.success("Cập nhật thành công");
  //     } else {
  //       await createProduct(form);
  //       toast.success("Thêm sản phẩm thành công");
  //     }
  //     setModal(false);
  //     load();
  //   } catch (err) {
  //     toast.error(err.response?.data?.message || "Có lỗi xảy ra");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      categoryId: form.categoryId || null,
      costPrice: Number(form.costPrice) || 0,
      sellPrice: Number(form.sellPrice) || 0,
      // Nếu là tạo mới (!editing), ép stock = 0.
      // Nếu là sửa, giữ nguyên giá trị cũ p.stock hoặc xóa khỏi payload để backend không update nhầm
      stock: editing ? form.stock : 0,
      minStock: Number(form.minStock) || 0,
    };
    // ... rest of code

    try {
      if (editing) {
        await updateProduct(editing.id, payload); // Gửi payload đã xử lý
        toast.success("Cập nhật thành công");
      } else {
        await createProduct(payload); // Gửi payload đã xử lý
        toast.success("Thêm sản phẩm thành công");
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
    if (!confirm("Xóa sản phẩm này?")) return;
    try {
      await deleteProduct(id);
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
        <span className="page-title">
          📦 Sản phẩm ({pagination.total || 0})
        </span>
        <button className="btn btn-primary" onClick={openCreate}>
          + Thêm sản phẩm
        </button>
      </div>

      <div className="search-bar">
        <input
          placeholder="🔍 Tìm theo tên, mã vạch..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          style={{ width: 180 }}
        >
          <option value="">Tất cả danh mục</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Mã vạch</th>
                <th>Danh mục</th>
                <th className="text-right">Giá nhập</th>
                <th className="text-right">Giá bán</th>
                <th className="text-right">Tồn kho</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td
                    style={{
                      color: "var(--text-muted)",
                      fontFamily: "monospace",
                    }}
                  >
                    {p.barcode}
                  </td>
                  <td>{p.category?.name || "—"}</td>
                  <td className="text-right">{fmt(p.costPrice)}</td>
                  <td
                    className="text-right"
                    style={{ fontWeight: 600, color: "var(--success)" }}
                  >
                    {fmt(p.sellPrice)}
                  </td>
                  <td className="text-right">
                    <span
                      className={`badge ${p.stock <= p.minStock ? "badge-danger" : "badge-success"}`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => openEdit(p)}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(p.id)}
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
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      color: "var(--text-muted)",
                      padding: 32,
                    }}
                  >
                    Không tìm thấy sản phẩm
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title={editing ? "Sửa sản phẩm" : "Thêm sản phẩm"}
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
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Tên sản phẩm *</label>
              <input value={form.name} onChange={set("name")} required />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Mã vạch</label>
                <input value={form.barcode} onChange={set("barcode")} />
              </div>
              <div className="form-group">
                <label>Đơn vị</label>
                <input
                  value={form.unit}
                  onChange={set("unit")}
                  placeholder="cái, hộp, kg..."
                />
              </div>
            </div>
            <div className="form-group">
              <label>Danh mục</label>
              <select value={form.categoryId} onChange={set("categoryId")}>
                <option value="">-- Chọn danh mục --</option>
                {cats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Giá nhập (đ)</label>
                <input
                  type="number"
                  value={form.costPrice}
                  onChange={set("costPrice")}
                />
              </div>
              <div className="form-group">
                <label>Giá bán (đ) *</label>
                <input
                  type="number"
                  value={form.sellPrice}
                  onChange={set("sellPrice")}
                  required
                />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Tồn kho</label>
                <input
                  type="number"
                  value={editing ? form.stock : 0} // Hiện stock hiện tại nếu sửa, hiện 0 nếu thêm mới
                  disabled // Khóa không cho nhập
                  className="bg-light" // Thêm style để người dùng biết ô này bị khóa
                  style={{ backgroundColor: "#f8f9fa", cursor: "not-allowed" }}
                />
                <small style={{ color: "var(--text-muted)" }}>
                  * Tồn kho sẽ được cập nhật khi bạn thực hiện "Nhập hàng"
                </small>
              </div>
              <div className="form-group">
                <label>Cảnh báo tối thiểu</label>
                <input
                  type="number"
                  value={form.minStock}
                  onChange={set("minStock")}
                />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
