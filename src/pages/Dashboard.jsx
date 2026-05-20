import { useState, useEffect } from "react";
import { getRevenueByDay } from "../api/reports";
import { getLowStock } from "../api/products";
import { getCurrentShift } from "../api/shifts";
import { getOrders } from "../api/orders";
import { useAuth } from "../contexts/AuthContext";
import dayjs from "dayjs";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [low, setLow] = useState([]);
  const [shift, setShift] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    if (!user) return;
    const today = dayjs().format("YYYY-MM-DD");
    const isAdminOrManager = ["admin", "manager"].includes(user.role);
    //   getRevenueByDay(today)
    //     .then((r) => setStats(r.data.data?.[0]))
    //     .catch(() => {});
    //   getLowStock()
    //     .then((r) => setLow(r.data.data || []))
    //     .catch(() => {});
    //   getCurrentShift()
    //     .then((r) => setShift(r.data.data))
    //     .catch(() => {});
    //   getOrders({ limit: 5 })
    //     .then((r) => setRecent(r.data.data || []))
    //     .catch(() => {});
    // }, []);

    // Chỉ gọi API báo cáo và tồn kho nếu có quyền
    if (isAdminOrManager) {
      getRevenueByDay(today)
        .then((r) => setStats(r.data.data?.[0]))
        .catch(() => {});
      getLowStock()
        .then((r) => setLow(r.data.data || []))
        .catch(() => {});
    }

    // Các API chung cho nhân viên (Staff)
    if (user.role !== "user") {
      getCurrentShift()
        .then((r) => setShift(r.data.data))
        .catch(() => {});
      getOrders({ limit: 5 })
        .then((r) => setRecent(r.data.data || []))
        .catch(() => {});
    }
  }, [user]); // QUAN TRỌNG: Thêm user vào dependency để chạy lại khi login xong

  const isAdminOrManager = ["admin", "manager"].includes(user?.role);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>
          Xin chào, {user?.name} 👋
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
          {dayjs().format("dddd, DD/MM/YYYY")}
        </p>
      </div>

      {/* Stats - Chỉ hiện cho Admin và Manager */}
      {isAdminOrManager && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Doanh thu hôm nay</div>
            <div className="stat-value" style={{ color: "var(--success)" }}>
              {fmt(stats?.totalRevenue)}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Số đơn hôm nay</div>
            <div className="stat-value" style={{ color: "var(--primary)" }}>
              {stats?.totalOrders || 0}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Giảm giá hôm nay</div>
            <div className="stat-value" style={{ color: "var(--warning)" }}>
              {fmt(stats?.totalDiscount)}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Sản phẩm sắp hết</div>
            <div
              className="stat-value"
              style={{
                color: low.length > 0 ? "var(--danger)" : "var(--text)",
              }}
            >
              {low.length}
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isAdminOrManager ? "1fr 1fr" : "1fr",
          gap: 16,
        }}
      >
        {/* Ca làm việc - Chỉ hiện cho Admin/Manager/Cashier, ẩn với User khách hàng */}
        {user?.role !== "user" && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12 }}>
              🕐 Ca làm việc hiện tại
            </h3>
            {shift ? (
              <div>
                <p>
                  Mở ca lúc:{" "}
                  <strong>{dayjs(shift.openTime).format("HH:mm DD/MM")}</strong>
                </p>
                <p style={{ marginTop: 6 }}>
                  Tiền đầu ca: <strong>{fmt(shift.openingCash)}</strong>
                </p>
                <span className="badge badge-success" style={{ marginTop: 8 }}>
                  Đang mở
                </span>
              </div>
            ) : (
              <p style={{ color: "var(--text-muted)" }}>Chưa mở ca hôm nay</p>
            )}
          </div>
        )}

        {/* Cảnh báo hết hàng - Chỉ hiện cho Admin và Manager */}
        {isAdminOrManager && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12 }}>
              ⚠️ Sắp hết hàng
            </h3>
            {low.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>
                Tất cả sản phẩm còn hàng ✅
              </p>
            ) : (
              low.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <span>{p.name}</span>
                  <span className="badge badge-danger">Còn {p.stock}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Đơn hàng gần đây - Hiện cho tất cả nhưng đổi tiêu đề nếu là User */}
        <div
          className="card"
          style={{ gridColumn: isAdminOrManager ? "1 / -1" : "auto" }}
        >
          <h3 style={{ fontWeight: 700, marginBottom: 12 }}>
            {user?.role === "user"
              ? "🛒 Đơn hàng của bạn"
              : "📋 Đơn hàng gần đây"}
          </h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Thời gian</th>
                  <th>Thanh toán</th>
                  <th className="text-right">Tổng tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>{o.orderCode}</td>
                    <td>{dayjs(o.createdAt).format("HH:mm DD/MM")}</td>
                    <td>{o.paymentMethod}</td>
                    <td className="text-right">{fmt(o.finalAmount)}</td>
                    <td>
                      <span
                        className={`badge badge-${o.status === "completed" ? "success" : "danger"}`}
                      >
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        textAlign: "center",
                        color: "var(--text-muted)",
                      }}
                    >
                      Chưa có đơn hàng nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  // return (
  //   <div>
  //     <div style={{ marginBottom: 20 }}>
  //       <h2 style={{ fontSize: 18, fontWeight: 700 }}>
  //         Xin chào, {user?.name} 👋
  //       </h2>
  //       <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
  //         {dayjs().format("dddd, DD/MM/YYYY")}
  //       </p>
  //     </div>

  //     {/* Stats */}
  //     <div className="stats-row">
  //       <div className="stat-card">
  //         <div className="stat-label">Doanh thu hôm nay</div>
  //         <div className="stat-value" style={{ color: "var(--success)" }}>
  //           {fmt(stats?.totalRevenue)}
  //         </div>
  //       </div>
  //       <div className="stat-card">
  //         <div className="stat-label">Số đơn hôm nay</div>
  //         <div className="stat-value" style={{ color: "var(--primary)" }}>
  //           {stats?.totalOrders || 0}
  //         </div>
  //       </div>
  //       <div className="stat-card">
  //         <div className="stat-label">Giảm giá hôm nay</div>
  //         <div className="stat-value" style={{ color: "var(--warning)" }}>
  //           {fmt(stats?.totalDiscount)}
  //         </div>
  //       </div>
  //       <div className="stat-card">
  //         <div className="stat-label">Sản phẩm sắp hết</div>
  //         <div
  //           className="stat-value"
  //           style={{ color: low.length > 0 ? "var(--danger)" : "var(--text)" }}
  //         >
  //           {low.length}
  //         </div>
  //       </div>
  //     </div>

  //     <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
  //       {/* Ca làm việc */}
  //       <div className="card">
  //         <h3 style={{ fontWeight: 700, marginBottom: 12 }}>
  //           🕐 Ca làm việc hiện tại
  //         </h3>
  //         {shift ? (
  //           <div>
  //             <p>
  //               Mở ca lúc:{" "}
  //               <strong>{dayjs(shift.openTime).format("HH:mm DD/MM")}</strong>
  //             </p>
  //             <p style={{ marginTop: 6 }}>
  //               Tiền đầu ca: <strong>{fmt(shift.openingCash)}</strong>
  //             </p>
  //             <span className="badge badge-success" style={{ marginTop: 8 }}>
  //               Đang mở
  //             </span>
  //           </div>
  //         ) : (
  //           <p style={{ color: "var(--text-muted)" }}>Chưa mở ca hôm nay</p>
  //         )}
  //       </div>

  //       {/* Cảnh báo hết hàng */}
  //       <div className="card">
  //         <h3 style={{ fontWeight: 700, marginBottom: 12 }}>⚠️ Sắp hết hàng</h3>
  //         {low.length === 0 ? (
  //           <p style={{ color: "var(--text-muted)" }}>
  //             Tất cả sản phẩm còn hàng ✅
  //           </p>
  //         ) : (
  //           low.slice(0, 4).map((p) => (
  //             <div
  //               key={p.id}
  //               style={{
  //                 display: "flex",
  //                 justifyContent: "space-between",
  //                 padding: "6px 0",
  //                 borderBottom: "1px solid var(--border)",
  //               }}
  //             >
  //               <span>{p.name}</span>
  //               <span className="badge badge-danger">Còn {p.stock}</span>
  //             </div>
  //           ))
  //         )}
  //       </div>

  //       {/* Đơn hàng gần đây */}
  //       <div className="card" style={{ gridColumn: "1 / -1" }}>
  //         <h3 style={{ fontWeight: 700, marginBottom: 12 }}>
  //           📋 Đơn hàng gần đây
  //         </h3>
  //         <div className="table-wrap">
  //           <table>
  //             <thead>
  //               <tr>
  //                 <th>Mã đơn</th>
  //                 <th>Thời gian</th>
  //                 <th>Thanh toán</th>
  //                 <th className="text-right">Tổng tiền</th>
  //                 <th>Trạng thái</th>
  //               </tr>
  //             </thead>
  //             <tbody>
  //               {recent.map((o) => (
  //                 <tr key={o.id}>
  //                   <td style={{ fontWeight: 600 }}>{o.orderCode}</td>
  //                   <td>{dayjs(o.createdAt).format("HH:mm DD/MM")}</td>
  //                   <td>{o.paymentMethod}</td>
  //                   <td className="text-right">{fmt(o.finalAmount)}</td>
  //                   <td>
  //                     <span
  //                       className={`badge badge-${o.status === "completed" ? "success" : "danger"}`}
  //                     >
  //                       {o.status}
  //                     </span>
  //                   </td>
  //                 </tr>
  //               ))}
  //               {recent.length === 0 && (
  //                 <tr>
  //                   <td
  //                     colSpan={5}
  //                     style={{
  //                       textAlign: "center",
  //                       color: "var(--text-muted)",
  //                     }}
  //                   >
  //                     Chưa có đơn hàng nào
  //                   </td>
  //                 </tr>
  //               )}
  //             </tbody>
  //           </table>
  //         </div>
  //       </div>
  //     </div>
  //   </div>
  // );
}
