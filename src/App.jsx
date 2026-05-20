import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import POS from "./pages/POS";
import Orders from "./pages/Orders";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import StockImports from "./pages/StockImports";
import Suppliers from "./pages/Suppliers";
import Customers from "./pages/Customers";
import Promotions from "./pages/Promotions";
import Shifts from "./pages/Shifts";
import Reports from "./pages/Reports";
import Users from "./pages/Users";

// Bọc các trang cần đăng nhập
function PrivateRoute({ children, managerOnly = false }) {
  const { user, isManager } = useAuth();

  // 1. Nếu chưa đăng nhập -> về trang login
  if (!user) return <Navigate to="/login" replace />;

  // 2. Nếu trang yêu cầu quyền Manager/Admin mà user không có quyền -> về Dashboard
  if (managerOnly && !isManager) return <Navigate to="/" replace />;

  return <Layout>{children}</Layout>;
}

// Nếu đã login rồi thì không vào login/register nữa
function PublicRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Private Routes - Mọi role đã đăng nhập đều vào được */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/pos"
          element={
            <PrivateRoute>
              <POS />
            </PrivateRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <PrivateRoute>
              <Orders />
            </PrivateRoute>
          }
        />
        <Route
          path="/products"
          element={
            <PrivateRoute>
              <Products />
            </PrivateRoute>
          }
        />
        <Route
          path="/categories"
          element={
            <PrivateRoute>
              <Categories />
            </PrivateRoute>
          }
        />
        <Route
          path="/customers"
          element={
            <PrivateRoute>
              <Customers />
            </PrivateRoute>
          }
        />
        <Route
          path="/promotions"
          element={
            <PrivateRoute>
              <Promotions />
            </PrivateRoute>
          }
        />
        <Route
          path="/shifts"
          element={
            <PrivateRoute>
              <Shifts />
            </PrivateRoute>
          }
        />

        {/* Manager/Admin ONLY - User thường truy cập sẽ bị đẩy về Dashboard */}
        <Route
          path="/stock-imports"
          element={
            <PrivateRoute managerOnly>
              <StockImports />
            </PrivateRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <PrivateRoute managerOnly>
              <Suppliers />
            </PrivateRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <PrivateRoute managerOnly>
              <Reports />
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute managerOnly>
              <Users />
            </PrivateRoute>
          }
        />

        {/* 404 Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
