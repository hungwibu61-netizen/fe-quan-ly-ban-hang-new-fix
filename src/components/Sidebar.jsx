import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const navItems = [
  { to: "/", icon: "📊", label: "Dashboard" },
  { to: "/pos", icon: "🛒", label: "Bán hàng (POS)" },
  { to: "/orders", icon: "📋", label: "Đơn hàng" },
  { to: "/products", icon: "📦", label: "Sản phẩm" },
  { to: "/categories", icon: "🗂️", label: "Danh mục" },
  { to: "/stock-imports", icon: "🚚", label: "Nhập hàng" },
  { to: "/suppliers", icon: "🏭", label: "Nhà cung cấp" },
  { to: "/customers", icon: "👥", label: "Khách hàng" },
  { to: "/promotions", icon: "🎁", label: "Khuyến mãi" },
  { to: "/shifts", icon: "🕐", label: "Ca làm việc" },
  { to: "/reports", icon: "📈", label: "Báo cáo" },
  { to: "/users", icon: "👤", label: "Nhân viên" },
];

const styles = {
  sidebar: {
    width: 230,
    background: "var(--sidebar-bg)",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
  },
  logo: { padding: "20px 20px 10px", borderBottom: "1px solid #1e293b" },
  logoTitle: { color: "#fff", fontWeight: 700, fontSize: 16 },
  logoSub: { color: "var(--sidebar-text)", fontSize: 12, marginTop: 2 },
  nav: { flex: 1, padding: "10px 0", overflowY: "auto" },
  bottom: { padding: "12px 12px", borderTop: "1px solid #1e293b" },
  userBox: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "8px 10px",
    borderRadius: 8,
  },
  userName: { color: "#fff", fontWeight: 600, fontSize: 13 },
  userRole: { color: "var(--sidebar-text)", fontSize: 11 },
  logoutBtn: {
    width: "100%",
    marginTop: 8,
    background: "#1e293b",
    color: "var(--sidebar-text)",
    border: "none",
    borderRadius: 8,
    padding: "8px",
    cursor: "pointer",
    fontSize: 13,
  },
};

export default function Sidebar() {
  const { user, logout, isManager } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // const visibleItems = navItems.filter((item) => {
  //   if (item.to === "/users") return isManager;
  //   if (item.to === "/reports") return isManager;
  //   if (item.to === "/stock-imports") return isManager;
  //   return true;
  // });

  const visibleItems = navItems.filter((item) => {
    const role = user?.role;

    // Nếu là User thường
    if (role === "user") {
      const userAllowed = [
        "/",
        "/pos",
        "/orders",
        "/products",
        "/categories",
        "/promotions",
      ];
      return userAllowed.includes(item.to);
    }

    // Nếu là Cashier (Thu ngân)
    if (role === "cashier") {
      const cashierAllowed = ["/", "/pos", "/orders", "/products", "/shifts"];
      return cashierAllowed.includes(item.to);
    }

    // Admin và Manager xem được tất cả
    return true;
  });

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoTitle}>🏪 Tiện Lợi Store</div>
        <div style={styles.logoSub}>Quản lý bán hàng</div>
      </div>

      <nav style={styles.nav}>
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 18px",
              margin: "1px 8px",
              borderRadius: 8,
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 500,
              color: isActive ? "#fff" : "var(--sidebar-text)",
              background: isActive ? "#2563eb" : "transparent",
              transition: "all .15s",
            })}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={styles.bottom}>
        <div style={styles.userBox}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={styles.userName}>{user?.name}</div>
            <div style={styles.userRole}>{user?.role}</div>
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          🚪 Đăng xuất
        </button>
      </div>
    </aside>
  );
}
