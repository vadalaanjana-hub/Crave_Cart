import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  Pencil,
  X,
  UtensilsCrossed,
  ClipboardList,
} from "lucide-react";
import "./style.css";

const API = "https://crave-cart-t3vi.onrender.com/api";
const FRONTEND_URL = window.location.origin;

const DEFAULT_IMAGE = `${FRONTEND_URL}/images/food-placeholder.jpg`;

const getImageUrl = (image) => { 
 if (!image) return DEFAULT_IMAGE;

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${FRONTEND_URL}/${image.replace(/^\/+/, "")}`;
};

const money = (n) => `₹${Number(n).toFixed(0)}`;


const blank = {
  name: "",
  category: "",
  price: "",
  description: "",
  image: DEFAULT_IMAGE,
};

export default function App() {
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [tab, setTab] = useState("menu");

  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [checkout, setCheckout] = useState(false);

  const [customer, setCustomer] = useState({
    customerName: "",
    phone: "",
    address: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // API REQUEST FUNCTION
  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  // LOAD MENU AND ORDERS
  async function loadData() {
    try {
      const [m, o] = await Promise.all([request("/menu"), request("/orders")]);

      setMenu(m);
      setOrders(o);
    } catch (error) {
      setMessage(`${error.message}. Make sure backend is running.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // CATEGORY FILTER
  const categories = ["All", ...new Set(menu.map((item) => item.category))];

  // SEARCH AND FILTER
  const visible = useMemo(() => {
    return menu.filter(
      (item) =>
        item.available &&
        item.name.toLowerCase().includes(search.toLowerCase()) &&
        (category === "All" || item.category === category),
    );
  }, [menu, search, category]);

  // CART CALCULATIONS
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // MESSAGE
  function notify(text) {
    setMessage(text);
    setTimeout(() => setMessage(""), 3500);
  }

  // IMAGE FALLBACK
  function handleImageError(e) {
    e.currentTarget.onerror = null;
    e.currentTarget.src = DEFAULT_IMAGE;
  }

  // ADD TO CART
  function addToCart(food) {
    setCart((old) =>
      old.some((item) => item.id === food.id)
        ? old.map((item) =>
            item.id === food.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...old, { ...food, quantity: 1 }],
    );

    notify(`${food.name} added to cart`);
  }

  // CHANGE QUANTITY
  function changeQty(id, delta) {
    setCart((old) =>
      old
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  // OPEN ADD FORM
  function openAdd() {
    setEditing(null);
    setForm(blank);
    setShowForm(true);
  }

  // OPEN EDIT FORM
  function openEdit(item) {
    setEditing(item.id);

    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
      image: item.image || DEFAULT_IMAGE,
    });

    setShowForm(true);
  }

  // CREATE AND UPDATE FOOD
  async function saveFood(e) {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        price: Number(form.price),
      };

      if (editing) {
        await request(`/menu/${editing}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await request("/menu", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setShowForm(false);
      setForm(blank);
      setEditing(null);

      await loadData();

      notify(editing ? "Food item updated" : "New food item added");
    } catch (error) {
      notify(error.message);
    }
  }

  // DELETE FOOD
  async function deleteFood(id) {
    if (!confirm("Delete this food item?")) return;

    try {
      await request(`/menu/${id}`, {
        method: "DELETE",
      });

      setCart((old) => old.filter((item) => item.id !== id));

      await loadData();

      notify("Food item deleted");
    } catch (error) {
      notify(error.message);
    }
  }

  // PLACE ORDER
  async function placeOrder(e) {
    e.preventDefault();

    try {
      const order = await request("/orders", {
        method: "POST",
        body: JSON.stringify({
          ...customer,
          items: cart.map((item) => ({
            foodId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      setOrders((old) => [order, ...old]);
      setCart([]);
      setCheckout(false);

      setCustomer({
        customerName: "",
        phone: "",
        address: "",
      });

      setTab("orders");

      notify("Order placed successfully!");
    } catch (error) {
      notify(error.message);
    }
  }

  // UPDATE ORDER STATUS
  async function updateStatus(id, status) {
    try {
      const updated = await request(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setOrders((old) => old.map((item) => (item.id === id ? updated : item)));

      notify("Order status updated");
    } catch (error) {
      notify(error.message);
    }
  }

  // DELETE ORDER
  async function deleteOrder(id) {
    if (!confirm("Delete this order record?")) return;

    try {
      await request(`/orders/${id}`, {
        method: "DELETE",
      });

      setOrders((old) => old.filter((item) => item.id !== id));

      notify("Order record deleted");
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <div className="app-shell">
      {/* NAVIGATION */}
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setTab("menu");
          }}
        >
          <span className="brand-mark">C</span>

          <span>
            crave
            <span className="brand-accent">cart</span>
            <small>GOOD FOOD, GOOD MOOD</small>
          </span>
        </a>

        <nav>
          <button
            className={tab === "menu" ? "nav-link active" : "nav-link"}
            onClick={() => setTab("menu")}
          >
            <UtensilsCrossed size={17} /> Menu
          </button>

          <button
            className={tab === "orders" ? "nav-link active" : "nav-link"}
            onClick={() => setTab("orders")}
          >
            <ClipboardList size={17} /> Orders
          </button>

          <button className="cart-button" onClick={() => setCheckout(true)}>
            <ShoppingBag size={18} />
            Cart
            <b>{cartCount}</b>
          </button>
        </nav>
      </header>

      <main>
        {/* FOOD MENU */}
        {tab === "menu" ? (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">FRESHLY MADE • JUST FOR YOU</span>

                <h1>
                  Your cravings.
                  <br />
                  <em>Our kitchen.</em>
                </h1>

                <p>
                  Delicious comfort food, made fresh and delivered with a little
                  extra love.
                </p>

                <button
                  className="primary-btn"
                  onClick={() =>
                    document
                      .getElementById("food-menu")
                      .scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Explore menu <span>→</span>
                </button>
              </div>

              <div className="hero-art">
                <div className="hero-circle"></div>
                <span className="hero-food">🍕</span>
                <span className="float-chip chip-one">Fresh & tasty ✨</span>
                <span className="float-chip chip-two">Made with love ♡</span>
              </div>
            </section>

            <section id="food-menu" className="menu-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">WHAT ARE YOU IN THE MOOD FOR?</span>

                  <h2>Explore our menu</h2>
                </div>

                <button className="outline-btn" onClick={openAdd}>
                  <Plus size={17} /> Add food item
                </button>
              </div>

              {/* SEARCH AND CATEGORY FILTER */}
              <div className="toolbar">
                <div className="search-box">
                  <Search size={18} />

                  <input
                    placeholder="Search your favourite food..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="filters">
                  {categories.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCategory(c)}
                      className={category === c ? "filter active" : "filter"}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <p className="empty">Loading delicious food...</p>
              ) : visible.length === 0 ? (
                <p className="empty">No food items found.</p>
              ) : (
                <div className="food-grid">
                  {visible.map((item) => (
                    <article className="food-card" key={item.id}>
                      {/* FOOD IMAGE */}
                      <div className="food-visual">
                        <img
                          src={item.image || DEFAULT_IMAGE}
                          alt={item.name}
                          onError={handleImageError}
                        />

                        <small>{item.category}</small>
                      </div>

                      <div className="food-info">
                        <div className="food-title">
                          <h3>{item.name}</h3>
                          <strong>{money(item.price)}</strong>
                        </div>

                        <p>{item.description}</p>

                        <div className="card-actions">
                          <button
                            className="add-btn"
                            onClick={() => addToCart(item)}
                          >
                            Add to cart <Plus size={15} />
                          </button>

                          <div className="icon-actions">
                            <button
                              title="Edit item"
                              onClick={() => openEdit(item)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title="Delete item"
                              onClick={() => deleteFood(item.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          /* ORDER MANAGEMENT */
          <section className="orders-section">
            <span className="eyebrow">YOUR CRAVE CART ACTIVITY</span>

            <h2>Order management</h2>

            <p className="subtext">
              Review orders and update their delivery status.
            </p>

            {orders.length === 0 ? (
              <div className="empty-panel">
                <span>🧾</span>
                <h3>No orders yet</h3>
                <p>Your placed orders will appear here.</p>

                <button className="primary-btn" onClick={() => setTab("menu")}>
                  Browse menu
                </button>
              </div>
            ) : (
              <div className="order-list">
                {orders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <div className="order-top">
                      <div>
                        <span className="order-id">
                          ORDER #{order.id.slice(0, 8).toUpperCase()}
                        </span>

                        <h3>{order.customerName}</h3>

                        <p>{new Date(order.createdAt).toLocaleString()}</p>
                      </div>

                      <strong>{money(order.total)}</strong>
                    </div>

                    <p className="order-address">
                      📍 {order.address} · {order.phone}
                    </p>

                    <div className="order-items">
                      {order.items.map((item, index) => (
                        <span className="order-item-line" key={index}>
                          <img
                            src={item.image || DEFAULT_IMAGE}
                            alt={item.name}
                            className="order-food-image"
                            onError={handleImageError}
                          />
                          {item.name} × {item.quantity}
                        </span>
                      ))}
                    </div>

                    <div className="order-bottom">
                      <label>
                        Status
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateStatus(order.id, e.target.value)
                          }
                        >
                          {[
                            "Received",
                            "Preparing",
                            "Out for delivery",
                            "Delivered",
                            "Cancelled",
                          ].map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </label>

                      <button
                        className="delete-order"
                        onClick={() => deleteOrder(order.id)}
                      >
                        <Trash2 size={15} />
                        Delete record
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer>
        <div className="footer-brand">
          crave<span>cart</span>
        </div>

        <p>Made for food lovers. © {new Date().getFullYear()} CraveCart</p>

        <span>Fresh bites. Happy vibes.</span>
      </footer>

      {/* NOTIFICATION */}
      {message && <div className="toast">{message}</div>}

      {/* ADD AND EDIT FOOD FORM */}
      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) =>
            e.target === e.currentTarget && setShowForm(false)
          }
        >
          <form className="modal" onSubmit={saveFood}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">MENU MANAGEMENT</span>

                <h2>{editing ? "Edit food item" : "Add a food item"}</h2>
              </div>

              <button
                type="button"
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <label>
              Food name
              <input
                required
                minLength="2"
                maxLength="50"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Paneer Tikka Wrap"
              />
            </label>

            <div className="form-row">
              <label>
                Category
                <input
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="e.g. Wraps"
                />
              </label>

              <label>
                Price (₹)
                <input
                  required
                  type="number"
                  min="1"
                  max="10000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="159"
                />
              </label>
            </div>

            <label>
              Description
              <textarea
                required
                minLength="5"
                maxLength="150"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe this delicious dish..."
              />
            </label>

            <label>
              Food image path
              <input
                required
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/paneer-wrap.jpg"
              />
              <small className="field-hint">
                Add the image inside frontend/public/images.
              </small>
            </label>

            <button className="primary-btn full-btn">
              {editing ? "Save changes" : "Add to menu"}
              <span>→</span>
            </button>
          </form>
        </div>
      )}

      {/* SHOPPING CART AND CHECKOUT */}
      {checkout && (
        <div
          className="drawer-backdrop"
          onMouseDown={(e) =>
            e.target === e.currentTarget && setCheckout(false)
          }
        >
          <aside className="cart-drawer">
            <div className="drawer-head">
              <div>
                <span className="eyebrow">READY WHEN YOU ARE</span>

                <h2>
                  Your cart <span>({cartCount})</span>
                </h2>
              </div>

              <button className="close-btn" onClick={() => setCheckout(false)}>
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-panel">
                <span>🛍️</span>

                <h3>Your cart is empty</h3>

                <p>Add something tasty from the menu.</p>

                <button
                  className="primary-btn"
                  onClick={() => {
                    setCheckout(false);
                    setTab("menu");
                  }}
                >
                  Explore menu
                </button>
              </div>
            ) : (
              <>
                {/* CART ITEMS */}
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img
                        className="cart-emoji"
                        src={item.image || DEFAULT_IMAGE}
                        alt={item.name}
                        onError={handleImageError}
                      />

                      <div className="cart-item-info">
                        <b>{item.name}</b>

                        <small>{money(item.price)} each</small>

                        <div className="qty">
                          <button onClick={() => changeQty(item.id, -1)}>
                            <Minus size={13} />
                          </button>

                          <b>{item.quantity}</b>

                          <button onClick={() => changeQty(item.id, 1)}>
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>

                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span>Subtotal</span>
                  <strong>{money(total)}</strong>
                </div>

                <button
                  className="primary-btn full-btn"
                  onClick={() => setCheckout("form")}
                >
                  Continue to checkout <span>→</span>
                </button>

                {/* CUSTOMER DETAILS */}
                {checkout === "form" && (
                  <form className="checkout-form" onSubmit={placeOrder}>
                    <h3>Delivery details</h3>

                    <label>
                      Full name
                      <input
                        required
                        minLength="2"
                        value={customer.customerName}
                        onChange={(e) =>
                          setCustomer({
                            ...customer,
                            customerName: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      10-digit mobile number
                      <input
                        required
                        type="tel"
                        pattern="[0-9]{10}"
                        title="Enter a 10-digit mobile number"
                        value={customer.phone}
                        onChange={(e) =>
                          setCustomer({
                            ...customer,
                            phone: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Delivery address
                      <textarea
                        required
                        minLength="8"
                        value={customer.address}
                        onChange={(e) =>
                          setCustomer({
                            ...customer,
                            address: e.target.value,
                          })
                        }
                      />
                    </label>

                    <button className="primary-btn full-btn">
                      Place order · {money(total)}
                    </button>
                  </form>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
