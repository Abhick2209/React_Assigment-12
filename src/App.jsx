import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts,
  setSelectedCategory,
  setSearchQuery,
  setSortBy,
  resetFilters,
  selectCategories,
  selectFilteredProducts
} from './store/productsSlice';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  selectCartItems,
  selectCartCount,
  selectCartTotals,
  selectPromoCode
} from './store/cartSlice';
import { loginUser, logoutUser, clearAuthError } from './store/authSlice';
import { placeOrder, resetOrderStatus } from './store/ordersSlice';
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Star,
  Plus,
  Minus,
  Trash2,
  User,
  LogOut,
  CheckCircle2,
  Package,
  Loader2,
  AlertCircle,
  Lock,
  X,
  RefreshCw
} from 'lucide-react';

const formatUSD = (num) => `$${Number(num || 0).toFixed(2)}`;

export default function App() {
  const dispatch = useDispatch();

  // Active View: 'shop' | 'cart' | 'login' | 'checkout' | 'confirmation' | 'orders'
  const [view, setView] = useState('shop');
  const [postLoginRedirect, setPostLoginRedirect] = useState('shop');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Local Form Inputs
 // Local Form Inputs
  const [promoInput, setPromoInput] = useState('');
  const [loginForm, setLoginForm] = useState({
    name: 'Abhick Banerjee',
    email: 'abhick.banerjee@store.com',
    password: 'password123'
  });
  const [shippingForm, setShippingForm] = useState({
    fullName: 'Abhick Banerjee',
    address: 'Newtown, Action Area I',
    city: 'Kolkata',
    zip: '700156'
  });

  // Redux Selectors
  const { status: productsStatus, error: productsError, selectedCategory, searchQuery, sortBy } =
    useSelector((state) => state.products);
  const categories = useSelector(selectCategories);
  const filteredProducts = useSelector(selectFilteredProducts);

  const cartItems = useSelector(selectCartItems);
  const cartCount = useSelector(selectCartCount);
  const cartTotals = useSelector(selectCartTotals);
  const activePromo = useSelector(selectPromoCode);

  const { user, isAuthenticated, status: authStatus, error: authError } = useSelector(
    (state) => state.auth
  );
  const { history: orderHistory, latestOrder, status: orderStatus, error: orderError } =
    useSelector((state) => state.orders);

  // Fetch Fake Store API products on mount
  useEffect(() => {
    if (productsStatus === 'idle') {
      dispatch(fetchProducts());
    }
  }, [productsStatus, dispatch]);

  // Protected Route Guard helper
  const navigateProtected = (targetView) => {
    if (!isAuthenticated) {
      setPostLoginRedirect(targetView);
      dispatch(clearAuthError());
      setView('login');
    } else {
      if (user && !shippingForm.fullName) {
        setShippingForm((prev) => ({ ...prev, fullName: user.name }));
      }
      setView(targetView);
    }
  };

  // Handle Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const resultAction = await dispatch(loginUser(loginForm));
    if (loginUser.fulfilled.match(resultAction)) {
      setShippingForm((prev) => ({ ...prev, fullName: resultAction.payload.name }));
      setView(postLoginRedirect || 'shop');
    }
  };

  // Handle Checkout Submit
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    const resultAction = await dispatch(
      placeOrder({
        customer: user,
        shippingAddress: shippingForm,
        items: cartItems,
        totals: cartTotals
      })
    );
    if (placeOrder.fulfilled.match(resultAction)) {
      setView('confirmation');
    }
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand" onClick={() => setView('shop')}>
            <div className="brand-logo">
              <ShoppingBag size={20} />
            </div>
            <div>
              <div className="brand-name">ReduxMart</div>
              <div className="brand-tag">Redux Toolkit E-Commerce</div>
            </div>
          </div>

          <div className="nav-links">
            <button
              className={`nav-btn ${view === 'shop' ? 'active' : ''}`}
              onClick={() => setView('shop')}
            >
              Catalog
            </button>

            <button
              className={`nav-btn ${view === 'cart' ? 'active' : ''}`}
              onClick={() => setView('cart')}
            >
              <ShoppingCart size={15} />
              <span>Cart</span>
              {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
            </button>

            <button
              className={`nav-btn ${view === 'orders' ? 'active' : ''}`}
              onClick={() => navigateProtected('orders')}
            >
              <Package size={15} />
              <span>Orders ({orderHistory.length})</span>
            </button>

            {isAuthenticated ? (
              <>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155', padding: '0 6px' }}>
                  Hi, {user.name}
                </span>
                <button
                  className="nav-btn"
                  onClick={() => {
                    dispatch(logoutUser());
                    setView('shop');
                  }}
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                className={`nav-btn ${view === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setPostLoginRedirect('shop');
                  setView('login');
                }}
              >
                <User size={15} />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-wrap">
        {/* VIEW 1: PRODUCT CATALOG */}
        {view === 'shop' && (
          <>
            {/* Search, Sort & Category Filter Bar */}
            <section className="controls-bar">
              <div className="search-sort-row">
                <div className="search-box">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    className="input-field input-search"
                    placeholder="Search products by title, category, or keyword..."
                    value={searchQuery}
                    onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                  />
                </div>

                <select
                  className="select-field"
                  value={sortBy}
                  onChange={(e) => dispatch(setSortBy(e.target.value))}
                >
                  <option value="default">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating-desc">Highest Rated</option>
                </select>
              </div>

              <div className="category-pills">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    className={`cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => dispatch(setSelectedCategory(cat))}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </section>

            {/* Loading State */}
            {productsStatus === 'loading' && (
              <div className="status-card">
                <Loader2 size={36} className="spinner" />
                <h3 style={{ marginTop: 12 }}>Loading Products from Fake Store API...</h3>
              </div>
            )}

            {/* Error State */}
            {productsStatus === 'failed' && (
              <div className="status-card">
                <AlertCircle size={36} color="#dc2626" style={{ margin: '0 auto' }} />
                <h3 style={{ marginTop: 12, color: '#dc2626' }}>API Request Failed</h3>
                <p style={{ color: '#64748b', margin: '6px 0 16px' }}>{productsError}</p>
                <button
                  className="btn-primary"
                  style={{ width: 'auto' }}
                  onClick={() => dispatch(fetchProducts())}
                >
                  <RefreshCw size={15} /> Retry Fetch
                </button>
              </div>
            )}

            {/* Empty Results State */}
            {productsStatus === 'succeeded' && filteredProducts.length === 0 && (
              <div className="status-card">
                <h3>No Products Match Your Filters</h3>
                <p style={{ color: '#64748b', margin: '6px 0 16px' }}>
                  Try clearing your search term or resetting category filters.
                </p>
                <button
                  className="btn-primary"
                  style={{ width: 'auto' }}
                  onClick={() => dispatch(resetFilters())}
                >
                  Reset Filters
                </button>
              </div>
            )}

            {/* Product Grid */}
            {productsStatus === 'succeeded' && filteredProducts.length > 0 && (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="product-card">
                    <div
                      className="product-img-box"
                      onClick={() => setSelectedProduct(product)}
                    >
                      <img src={product.image} alt={product.title} />
                    </div>

                    <span className="product-cat">{product.category}</span>
                    <h2
                      className="product-title"
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product.title}
                    </h2>

                    <div className="product-meta">
                      <span className="product-price">{formatUSD(product.price)}</span>
                      <span className="product-rating">
                        <Star size={13} fill="#d97706" /> {product.rating?.rate || '4.5'}
                      </span>
                    </div>

                    <button
                      className="btn-primary"
                      onClick={() => dispatch(addToCart(product))}
                    >
                      <Plus size={16} /> Add to Cart
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* VIEW 2: SHOPPING CART */}
        {view === 'cart' && (
          <div className="cart-layout">
            <div className="panel-card">
              <h2 style={{ marginBottom: 16 }}>Shopping Cart ({cartCount} items)</h2>
              {cartItems.length === 0 ? (
                <div style={{ padding: '32px 0', textAlign: 'center', color: '#64748b' }}>
                  <p style={{ marginBottom: 16 }}>Your cart is empty.</p>
                  <button
                    className="btn-primary"
                    style={{ width: 'auto' }}
                    onClick={() => setView('shop')}
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <img src={item.image} alt={item.title} className="cart-thumb" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: '#64748b' }}>
                        {formatUSD(item.price)} each
                      </div>
                    </div>

                    <div className="qty-controls">
                      <button
                        className="qty-btn"
                        onClick={() =>
                          dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                        }
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontWeight: 700, fontSize: 13 }}>{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() =>
                          dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                        }
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div style={{ fontWeight: 700, minWidth: 70, textAlign: 'right' }}>
                      {formatUSD(item.price * item.quantity)}
                    </div>

                    <button
                      onClick={() => dispatch(removeFromCart(item.id))}
                      style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer' }}
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Price Breakdown Panel */}
            <div className="panel-card">
              <h3 style={{ marginBottom: 14 }}>Order Summary</h3>

              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Promo: SAVE10 or WELCOME20"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button
                  className="nav-btn"
                  onClick={() => dispatch(applyPromoCode(promoInput))}
                >
                  Apply
                </button>
              </div>

              {activePromo && (
                <p
                  style={{
                    fontSize: 12,
                    marginBottom: 12,
                    color: cartTotals.isValidPromo ? '#16a34a' : '#dc2626'
                  }}
                >
                  {cartTotals.isValidPromo
                    ? `Promo "${activePromo}" applied (${cartTotals.discountRate * 100}% off)!`
                    : `Invalid promo code "${activePromo}". Try SAVE10 or WELCOME20.`}
                </p>
              )}

              <div className="summary-line">
                <span>Subtotal</span>
                <span>{formatUSD(cartTotals.subtotal)}</span>
              </div>
              <div className="summary-line" style={{ color: '#16a34a' }}>
                <span>Discount</span>
                <span>−{formatUSD(cartTotals.discount)}</span>
              </div>
              <div className="summary-line">
                <span>Estimated Tax (8%)</span>
                <span>{formatUSD(cartTotals.tax)}</span>
              </div>
              <div className="summary-total">
                <span>Final Total</span>
                <span>{formatUSD(cartTotals.finalTotal)}</span>
              </div>

              <button
                className="btn-primary"
                style={{ marginTop: 18 }}
                disabled={cartItems.length === 0}
                onClick={() => {
                  dispatch(resetOrderStatus());
                  navigateProtected('checkout');
                }}
              >
                <Lock size={15} />
                <span>{isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}</span>
              </button>
            </div>
          </div>
        )}

        {/* VIEW 3: LOGIN (SIMULATED SESSION) */}
        {view === 'login' && (
          <div className="auth-card">
            <h2 style={{ marginBottom: 6 }}>Sign In to Continue</h2>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 18 }}>
              Protected routes (Checkout & Order History) require an active session.
            </p>

            {authError && <div className="error-banner">{authError}</div>}

            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={loginForm.name}
                  onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={authStatus === 'loading'}
              >
                {authStatus === 'loading' ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </div>
        )}

        {/* VIEW 4: PROTECTED CHECKOUT WORKFLOW */}
        {view === 'checkout' && isAuthenticated && (
          <div className="cart-layout">
            <form onSubmit={handleCheckoutSubmit} className="panel-card">
              <h2 style={{ marginBottom: 16 }}>Shipping & Payment Details</h2>
              {orderError && <div className="error-banner">{orderError}</div>}

              <div className="form-group">
                <label>Recipient Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={shippingForm.fullName}
                  onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Street Address</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={shippingForm.address}
                  onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={shippingForm.city}
                    onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Postal Code</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={shippingForm.zip}
                    onChange={(e) => setShippingForm({ ...shippingForm, zip: e.target.value })}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={orderStatus === 'loading' || cartItems.length === 0}
              >
                {orderStatus === 'loading'
                  ? 'Processing Order...'
                  : `Place Order (${formatUSD(cartTotals.finalTotal)})`}
              </button>
            </form>

            <div className="panel-card">
              <h3 style={{ marginBottom: 12 }}>Items in Order</h3>
              {cartItems.map((item) => (
                <div key={item.id} className="summary-line">
                  <span>
                    {item.title.slice(0, 24)}... × {item.quantity}
                  </span>
                  <span>{formatUSD(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="summary-total">
                <span>Total Paid</span>
                <span>{formatUSD(cartTotals.finalTotal)}</span>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: ORDER CONFIRMATION */}
        {view === 'confirmation' && latestOrder && (
          <div className="status-card" style={{ maxWidth: 620, margin: '0 auto' }}>
            <CheckCircle2 size={48} color="#16a34a" style={{ margin: '0 auto' }} />
            <h2 style={{ marginTop: 12 }}>Order Confirmed!</h2>
            <p style={{ color: '#64748b', marginTop: 6 }}>
              Order ID: <strong>{latestOrder.orderId}</strong> • Placed on {latestOrder.date}
            </p>
            <p style={{ marginTop: 12, fontSize: 15 }}>
              Total Charged: <strong>{formatUSD(latestOrder.totals.finalTotal)}</strong>
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 22 }}>
              <button
                className="btn-primary"
                style={{ width: 'auto' }}
                onClick={() => setView('orders')}
              >
                View Order History
              </button>
              <button className="nav-btn" onClick={() => setView('shop')}>
                Continue Shopping
              </button>
            </div>
          </div>
        )}

        {/* VIEW 6: PROTECTED ORDER HISTORY */}
        {view === 'orders' && isAuthenticated && (
          <div className="panel-card">
            <h2 style={{ marginBottom: 16 }}>Order History ({orderHistory.length})</h2>
            {orderHistory.length === 0 ? (
              <p style={{ color: '#64748b' }}>You have not placed any orders yet.</p>
            ) : (
              orderHistory.map((ord) => (
                <div
                  key={ord.orderId}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 14
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <strong>{ord.orderId}</strong>
                    <span style={{ color: '#16a34a', fontWeight: 700 }}>{ord.status}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                    {ord.date} • Shipped to {ord.shippingAddress.address}, {ord.shippingAddress.city}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>
                    {ord.items.length} item(s) — Total: {formatUSD(ord.totals.finalTotal)}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>
              <X size={16} />
            </button>
            <div className="detail-grid">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.title}
                style={{ width: '100%', maxHeight: 240, objectFit: 'contain' }}
              />
              <div>
                <span className="product-cat">{selectedProduct.category}</span>
                <h2 style={{ fontSize: 20, margin: '6px 0 10px' }}>{selectedProduct.title}</h2>
                <p style={{ fontSize: 13, color: '#475569', marginBottom: 14 }}>
                  {selectedProduct.description}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <span style={{ fontSize: 22, fontWeight: 800 }}>
                    {formatUSD(selectedProduct.price)}
                  </span>
                  <span className="product-rating">
                    <Star size={14} fill="#d97706" /> {selectedProduct.rating?.rate} (
                    {selectedProduct.rating?.count} reviews)
                  </span>
                </div>
                <button
                  className="btn-primary"
                  onClick={() => {
                    dispatch(addToCart(selectedProduct));
                    setSelectedProduct(null);
                  }}
                >
                  <Plus size={16} /> Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}