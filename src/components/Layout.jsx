import Sidebar from "./Sidebar";
import Header from "./Header";
import ToastContainer from "./Toast";
import { useLocation } from "react-router-dom";

const titles = {
  "/": "Dashboard",
  "/pos": "Bán hàng (POS)",
  "/orders": "Đơn hàng",
  "/products": "Sản phẩm",
  "/categories": "Danh mục",
  "/stock-imports": "Nhập hàng",
  "/suppliers": "Nhà cung cấp",
  "/customers": "Khách hàng",
  "/promotions": "Khuyến mãi",
  "/shifts": "Ca làm việc",
  "/reports": "Báo cáo",
  "/users": "Nhân viên",
};

export default function Layout({ children }) {
  const { pathname } = useLocation();
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <Header title={titles[pathname] || "Trang"} />
        <main className="page">{children}</main>
      </div>
      <ToastContainer />
    </div>
  );
}
