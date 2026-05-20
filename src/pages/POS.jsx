import { useState, useEffect, useRef } from "react";
import { getByBarcode, getProducts } from "../api/products";
import { getCustomers, findByPhone } from "../api/customers";
import { getActive } from "../api/promotions";
import { createOrder } from "../api/orders";
import { toast } from "../components/Toast";

const fmt = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

export default function POS() {
  const [cart, setCart] = useState([]);
  const [barcode, setBarcode] = useState("");
  const [searchProd, setSearchProd] = useState("");
  const [products, setProducts] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [phoneInput, setPhoneInput] = useState("");
  const [promotions, setPromotions] = useState([]);
  const [promoId, setPromoId] = useState("");
  const [payment, setPayment] = useState("cash");
  const [cashInput, setCashInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const barcodeRef = useRef();

  useEffect(() => {
    getActive()
      .then((r) => setPromotions(r.data.data || []))
      .catch(() => {});
    barcodeRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!searchProd) {
      setProducts([]);
      return;
    }
    const t = setTimeout(
      () =>
        getProducts({ search: searchProd, limit: 8 })
          .then((r) => setProducts(r.data.data || []))
          .catch(() => {}),
      300,
    );
    return () => clearTimeout(t);
  }, [searchProd]);

  // Thêm sản phẩm vào giỏ
  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.productId === product.id);
      if (exists) {
        if (exists.quantity >= product.stock) {
          toast.error("Không đủ tồn kho");
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      if (product.stock <= 0) {
        toast.error("Sản phẩm đã hết hàng");
        return prev;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.sellPrice,
          quantity: 1,
          stock: product.stock,
        },
      ];
    });
    setSearchProd("");
    setProducts([]);
    barcodeRef.current?.focus();
  };

  // Quét mã vạch
  const handleBarcodeScan = async (e) => {
    if (e.key !== "Enter" || !barcode.trim()) return;
    try {
      const r = await getByBarcode(barcode.trim());
      addToCart(r.data.data);
      setBarcode("");
    } catch {
      toast.error("Không tìm thấy sản phẩm với mã vạch: " + barcode);
      setBarcode("");
    }
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(qty, i.stock) }
          : i,
      ),
    );
  };

  const removeItem = (productId) =>
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  const clearCart = () => {
    setCart([]);
    setCustomer(null);
    setPhoneInput("");
    setPromoId("");
    setCashInput("");
    setLastOrder(null);
  };

  // Tìm khách hàng theo SĐT
  const searchCustomer = async () => {
    if (!phoneInput.trim()) return;
    try {
      const r = await findByPhone(phoneInput.trim());
      setCustomer(r.data.data);
      toast.success(`Khách hàng: ${r.data.data.name}`);
    } catch {
      toast.error("Không tìm thấy khách hàng");
      setCustomer(null);
    }
  };

  // Tính tiền
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const selectedPromo = promotions.find((p) => p.id === +promoId);
  let discount = 0;
  if (selectedPromo) {
    discount =
      selectedPromo.type === "percent"
        ? Math.min(
            (subtotal * selectedPromo.value) / 100,
            selectedPromo.maxDiscount || Infinity,
          )
        : selectedPromo.value;
  }
  const total = subtotal - discount;
  const cashChange =
    payment === "cash" && cashInput ? Math.max(0, +cashInput - total) : 0;

  // Thanh toán
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Giỏ hàng trống");
      return;
    }
    setLoading(true);
    try {
      const r = await createOrder({
        items: cart.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        paymentMethod: payment,
        customerId: customer?.id || null,
        promotionId: promoId ? +promoId : null,
      });
      setLastOrder({ ...r.data.data, total, discount, cashChange });
      toast.success("Thanh toán thành công!");
      setCart([]);
      setCustomer(null);
      setPhoneInput("");
      setPromoId("");
      setCashInput("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Thanh toán thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 380px",
        gap: 16,
        height: "calc(100vh - 120px)",
      }}
    >
      {/* Cột trái — tìm & giỏ hàng */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {/* Tìm sản phẩm */}
        <div className="card" style={{ padding: 14 }}>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                }}
              >
                📷 QUÉT MÃ VẠCH
              </label>
              <input
                ref={barcodeRef}
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={handleBarcodeScan}
                placeholder="Quét hoặc nhập mã vạch → Enter"
                style={{ marginTop: 4 }}
              />
            </div>
            <div style={{ position: "relative" }}>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                }}
              >
                🔍 TÌM SẢN PHẨM
              </label>
              <input
                value={searchProd}
                onChange={(e) => setSearchProd(e.target.value)}
                placeholder="Nhập tên sản phẩm..."
                style={{ marginTop: 4 }}
              />
              {products.length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    background: "#fff",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    boxShadow: "0 4px 12px rgba(0,0,0,.1)",
                    zIndex: 100,
                  }}
                >
                  {products.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => addToCart(p)}
                      style={{
                        padding: "10px 14px",
                        cursor: "pointer",
                        borderBottom: "1px solid var(--border)",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "#f8fafc")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "#fff")
                      }
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>
                          {p.name}
                        </div>
                        <div
                          style={{ fontSize: 11, color: "var(--text-muted)" }}
                        >
                          Tồn: {p.stock}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, color: "var(--success)" }}>
                        {fmt(p.sellPrice)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Giỏ hàng */}
        <div
          className="card"
          style={{
            flex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <span style={{ fontWeight: 700 }}>
              🛒 Giỏ hàng ({cart.length} sản phẩm)
            </span>
            {cart.length > 0 && (
              <button className="btn btn-outline btn-sm" onClick={clearCart}>
                Xóa tất cả
              </button>
            )}
          </div>

          <div style={{ flex: 1, overflowY: "auto" }}>
            {cart.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: 40,
                  color: "var(--text-muted)",
                }}
              >
                <div style={{ fontSize: 48 }}>🛒</div>
                <div style={{ marginTop: 8 }}>
                  Quét mã vạch hoặc tìm sản phẩm để thêm vào giỏ
                </div>
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "left",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--text-muted)",
                      }}
                    >
                      Sản phẩm
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "right",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--text-muted)",
                      }}
                    >
                      Đơn giá
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "center",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--text-muted)",
                      }}
                    >
                      SL
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "right",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--text-muted)",
                      }}
                    >
                      Thành tiền
                    </th>
                    <th style={{ padding: "8px 12px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr
                      key={item.productId}
                      style={{ borderBottom: "1px solid var(--border)" }}
                    >
                      <td style={{ padding: "10px 12px", fontWeight: 500 }}>
                        {item.name}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          textAlign: "right",
                          color: "var(--text-muted)",
                        }}
                      >
                        {fmt(item.price)}
                      </td>
                      <td style={{ padding: "10px 12px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                          }}
                        >
                          <button
                            className="btn btn-outline btn-sm"
                            style={{ padding: "2px 8px" }}
                            onClick={() =>
                              updateQty(item.productId, item.quantity - 1)
                            }
                          >
                            −
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            min={1}
                            max={item.stock}
                            onChange={(e) =>
                              updateQty(item.productId, +e.target.value)
                            }
                            style={{
                              width: 50,
                              textAlign: "center",
                              padding: "4px",
                            }}
                          />
                          <button
                            className="btn btn-outline btn-sm"
                            style={{ padding: "2px 8px" }}
                            onClick={() =>
                              updateQty(item.productId, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          textAlign: "right",
                          fontWeight: 700,
                          color: "var(--success)",
                        }}
                      >
                        {fmt(item.price * item.quantity)}
                      </td>
                      <td style={{ padding: "10px 12px" }}>
                        <button
                          onClick={() => removeItem(item.productId)}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "var(--danger)",
                            fontSize: 16,
                          }}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Cột phải — thanh toán */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflowY: "auto",
        }}
      >
        {/* Thông báo đơn vừa tạo */}
        {lastOrder && (
          <div
            style={{
              background: "#dcfce7",
              borderRadius: 10,
              padding: 14,
              border: "1px solid #86efac",
            }}
          >
            <div style={{ fontWeight: 700, color: "#166534", marginBottom: 4 }}>
              ✅ Thanh toán thành công!
            </div>
            <div style={{ fontSize: 13, color: "#166534" }}>
              Mã đơn: <strong>{lastOrder.orderCode}</strong>
            </div>
            {lastOrder.cashChange > 0 && (
              <div style={{ fontSize: 13, color: "#166534", marginTop: 4 }}>
                Tiền thối: <strong>{fmt(lastOrder.cashChange)}</strong>
              </div>
            )}
          </div>
        )}

        {/* Khách hàng */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>👤 Khách hàng</div>
          {customer ? (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#eff6ff",
                borderRadius: 8,
                padding: "10px 12px",
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{customer.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {customer.phone} · {customer.point} điểm
                </div>
              </div>
              <button
                onClick={() => {
                  setCustomer(null);
                  setPhoneInput("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--danger)",
                  fontSize: 18,
                }}
              >
                ×
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Số điện thoại KH..."
                onKeyDown={(e) => e.key === "Enter" && searchCustomer()}
              />
              <button
                className="btn btn-outline btn-sm"
                style={{ whiteSpace: "nowrap" }}
                onClick={searchCustomer}
              >
                Tìm
              </button>
            </div>
          )}
        </div>

        {/* Khuyến mãi */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>🎁 Khuyến mãi</div>
          <select
            value={promoId}
            onChange={(e) => setPromoId(e.target.value)}
            style={{ width: "100%" }}
          >
            <option value="">-- Không áp dụng --</option>
            {promotions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.type === "percent" ? `${p.value}%` : fmt(p.value)}
              </option>
            ))}
          </select>
        </div>

        {/* Phương thức thanh toán */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>💳 Thanh toán</div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 8,
            }}
          >
            {[
              ["cash", "💵", "Tiền mặt"],
              ["card", "💳", "Thẻ"],
              ["transfer", "🏦", "Chuyển khoản"],
            ].map(([v, icon, label]) => (
              <button
                key={v}
                onClick={() => setPayment(v)}
                style={{
                  padding: "10px 6px",
                  borderRadius: 8,
                  border: `2px solid ${payment === v ? "var(--primary)" : "var(--border)"}`,
                  background: payment === v ? "#eff6ff" : "#fff",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 12,
                  color: payment === v ? "var(--primary)" : "var(--text)",
                }}
              >
                <div style={{ fontSize: 20 }}>{icon}</div>
                {label}
              </button>
            ))}
          </div>

          {payment === "cash" && (
            <div style={{ marginTop: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Tiền khách đưa</label>
                <input
                  type="number"
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                  placeholder="Nhập số tiền..."
                />
              </div>
              {cashInput && +cashInput >= total && (
                <div
                  style={{
                    marginTop: 8,
                    background: "#fef9c3",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontWeight: 700,
                    color: "#854d0e",
                  }}
                >
                  Tiền thối: {fmt(+cashInput - total)}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tổng tiền */}
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <span style={{ color: "var(--text-muted)" }}>Tạm tính</span>
            <span>{fmt(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span style={{ color: "var(--danger)" }}>Giảm giá</span>
              <span style={{ color: "var(--danger)" }}>-{fmt(discount)}</span>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 700,
              fontSize: 20,
              borderTop: "2px solid var(--border)",
              paddingTop: 10,
            }}
          >
            <span>Tổng cộng</span>
            <span style={{ color: "var(--success)" }}>{fmt(total)}</span>
          </div>

          <button
            className="btn btn-success"
            style={{
              width: "100%",
              justifyContent: "center",
              padding: 14,
              fontSize: 16,
              marginTop: 14,
              borderRadius: 10,
            }}
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
          >
            {loading ? "Đang xử lý..." : `✅ THANH TOÁN  ${fmt(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
