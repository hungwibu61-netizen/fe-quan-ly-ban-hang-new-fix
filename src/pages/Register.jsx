import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api/auth";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    username: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm)
      return setError("Mật khẩu xác nhận không khớp");
    if (form.password.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự");
    setLoading(true);
    try {
      await register({
        name: form.name,
        username: form.username,
        password: form.password,
      });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) =>
    setForm((p) => ({ ...p, [field]: e.target.value }));

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🏪</div>
        <h1 style={styles.title}>Tạo tài khoản</h1>
        <p style={styles.sub}>Điền thông tin để đăng ký</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Họ tên</label>
            <input
              value={form.name}
              onChange={set("name")}
              placeholder="Nguyễn Văn A"
              required
            />
          </div>
          <div className="form-group">
            <label>Tên đăng nhập</label>
            <input
              value={form.username}
              onChange={set("username")}
              placeholder="username"
              required
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Mật khẩu</label>
              <input
                type="password"
                value={form.password}
                onChange={set("password")}
                placeholder="••••••"
                required
              />
            </div>
            <div className="form-group">
              <label>Xác nhận</label>
              <input
                type="password"
                value={form.confirm}
                onChange={set("confirm")}
                placeholder="••••••"
                required
              />
            </div>
          </div>
          <button
            className="btn btn-primary"
            style={{
              width: "100%",
              justifyContent: "center",
              padding: 11,
              marginTop: 4,
            }}
            disabled={loading}
          >
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: 16,
            color: "var(--text-muted)",
            fontSize: 13,
          }}
        >
          Đã có tài khoản?{" "}
          <Link
            to="/login"
            style={{
              color: "var(--primary)",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "36px 32px",
    width: "100%",
    maxWidth: 420,
    boxShadow: "0 20px 60px rgba(0,0,0,.2)",
  },
  logo: { fontSize: 48, textAlign: "center" },
  title: { textAlign: "center", fontSize: 22, fontWeight: 700, marginTop: 8 },
  sub: {
    textAlign: "center",
    color: "var(--text-muted)",
    fontSize: 14,
    marginBottom: 24,
    marginTop: 4,
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "10px 14px",
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 13,
  },
};
