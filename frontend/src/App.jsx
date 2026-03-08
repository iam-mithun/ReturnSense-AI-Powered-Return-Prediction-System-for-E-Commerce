import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:3000/api';

function App() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [view, setView] = useState('shop'); // shop, admin
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (view === 'admin') fetchAnalytics();
  }, [view]);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/users`);
      setUsers(await res.json());
    } catch (e) { console.error('Error fetching users', e); }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      setProducts(await res.json());
    } catch (e) { console.error('Error fetching products', e); }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API_BASE}/analytics`);
      setAnalytics(await res.json());
    } catch (e) { console.error('Error fetching analytics', e); }
  };

  const simulateOrder = (product) => {
    setSelectedProduct(product);
    setRiskData(null);
  };

  const checkRisk = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch(`${API_BASE}/predict-return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.userId,
          productId: selectedProduct.productId,
          category: selectedProduct.category,
          price: selectedProduct.price,
          totalPurchases: user.totalPurchases,
          totalReturns: user.totalReturns,
          deliveryDays: selectedProduct.deliveryDays
        })
      });
      const data = await res.json();
      setRiskData(data);
    } catch (e) {
      console.error('Error checking risk:', e);
    } finally {
      setIsSimulating(false);
    }
  };

  const placeOrder = async () => {
    try {
      await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.userId,
          productId: selectedProduct.productId,
          predictedReturnProbability: riskData ? riskData.riskScore : 0
        })
      });
      alert('Order placed successfully!');
      setSelectedProduct(null);
      setRiskData(null);
      fetchUsers(); // refresh user stats
    } catch (e) {
      console.error('Error placing order', e);
    }
  };

  if (!user) {
    return (
      <div className="app-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="glass-card" style={{ width: '100%', maxWidth: '400px' }}>
          <h2>Welcome to ReturnSense</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', marginTop: '0.5rem' }}>Select a user profile to continue</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {users.map(u => (
              <div key={u.userId} className="glass-card" style={{ cursor: 'pointer', padding: '1rem' }} onClick={() => setUser(u)}>
                <strong>{u.name}</strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Purchases: {u.totalPurchases} | Returns: {u.totalReturns}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <nav>
        <h1>ReturnSense</h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span>Hello, <strong>{user.name}</strong></span>
          <button className="btn" onClick={() => setView(view === 'shop' ? 'admin' : 'shop')}>
            {view === 'shop' ? 'Admin Panel' : 'Shop Options'}
          </button>
          <button className="btn btn-danger" onClick={() => setUser(null)}>Logout</button>
        </div>
      </nav>

      {view === 'shop' && (
        <div>
          <h2 style={{ marginBottom: '1.5rem' }}>Product Catalog</h2>
          <div className="products-grid">
            {products.map(p => (
              <div key={p.productId} className="glass-card">
                <h3>{p.name}</h3>
                <p style={{ color: 'var(--accent-base)', fontWeight: '600', margin: '0.5rem 0' }}>${p.price}</p>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  <p>Category: {p.category}</p>
                  <p>Delivery: {p.deliveryDays} days</p>
                </div>
                <button className="btn" style={{ width: '100%' }} onClick={() => simulateOrder(p)}>Select & Simulate Order</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'admin' && (
        <div className="glass-card">
          <h2 style={{ marginBottom: '1rem' }}>Admin Analytics</h2>
          <p>Total Simulated Orders: {analytics?.totalOrders || 0}</p>

          <table style={{ marginTop: '2rem' }}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>User ID</th>
                <th>Product ID</th>
                <th>Risk Score</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {analytics?.orders?.map(o => (
                <tr key={o.orderId}>
                  <td>{o.orderId}</td>
                  <td>{o.userId}</td>
                  <td>{o.productId}</td>
                  <td style={{ color: o.predictedReturnProbability > 70 ? 'var(--danger)' : o.predictedReturnProbability > 40 ? 'var(--warning)' : 'var(--success)' }}>
                    {o.predictedReturnProbability}%
                  </td>
                  <td>{new Date(o.orderDate).toLocaleString()}</td>
                </tr>
              ))}
              {(!analytics?.orders || analytics.orders.length === 0) && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No orders yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedProduct && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedProduct(null) }}>
          <div className="glass-card modal-content" style={{ background: '#1e293b' }}>
            <h2>Simulate Order</h2>
            <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '1rem 0' }} />

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>{selectedProduct.name}</h3>
              <p>${selectedProduct.price} | {selectedProduct.category} | {selectedProduct.deliveryDays} days delivery</p>
            </div>

            <button className="btn" style={{ width: '100%', marginBottom: '1rem' }} onClick={checkRisk} disabled={isSimulating}>
              {isSimulating ? 'Analyzing Risk...' : 'Analyze Return Risk'}
            </button>

            {riskData && !riskData.error && (
              <div className={`risk-alert ${riskData.riskLevel.toLowerCase()}`}>
                <div style={{ flex: 1 }}>
                  <strong>Return Risk Score: {riskData.riskScore}%</strong>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'inherit' }}>
                    {riskData.riskLevel === 'High'
                      ? 'Users with similar buying patterns often return this product. Please review your purchase before placing the order.'
                      : riskData.riskLevel === 'Medium'
                        ? 'Moderate likelihood of return based on historical data.'
                        : 'Low chance of return.'}
                  </p>
                </div>
              </div>
            )}

            {riskData && riskData.error && (
              <div className="risk-alert high">
                <p>{riskData.error}</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button className="btn" style={{ flex: 1, background: 'var(--success)' }} onClick={placeOrder}>Place Order</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => setSelectedProduct(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
