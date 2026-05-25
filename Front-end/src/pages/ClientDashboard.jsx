import { useState, useEffect } from 'react';
import api from '../api';

export default function ClientDashboard() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  function showAlert(msg, type = 'success') {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3000);
  }

  useEffect(() => {
    api.get('/products')
      .then(res => setProducts(res.data))
      .catch(() => showAlert('Impossible de charger les produits.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  function addToCart(product) {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    showAlert(`"${product.name}" ajouté au panier ✓`);
  }

  function removeFromCart(id) {
    setCart(prev => prev.filter(i => i.id !== id));
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const emojis = ['👟', '👗', '📱', '💻', '🎧', '🕶️', '⌚', '🧳'];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '32px', alignItems: 'start' }}>
      {/* Products */}
      <div>
        {alert && <div className={`alert alert-${alert.type}`}>✅ {alert.msg}</div>}

        <div className="page-header">
          <div>
            <h2>🛍️ Boutique</h2>
            <p>{products.length} produit{products.length !== 1 ? 's' : ''} disponible{products.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-wrap">
            <div className="spinner" />
            <span>Chargement des produits...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>Aucun produit disponible pour le moment.</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((p, i) => (
              <div className="product-card" key={p.id}>
                <div className="product-img">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : emojis[i % emojis.length]}
                </div>
                <div className="product-body">
                  <div className="product-name">{p.name}</div>
                  <div className="product-cat">
                    {p.category ? (
                      <span className="badge badge-blue">{p.category.name}</span>
                    ) : (
                      <span className="badge badge-gray">Sans catégorie</span>
                    )}
                  </div>
                  <div className="product-footer">
                    <span className="product-price">{Number(p.price).toFixed(2)} €</span>
                    <button className="btn btn-sm btn-success" onClick={() => addToCart(p)}>
                      + Panier
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cart */}
      <div className="cart-panel">
        <div className="section-title">🛒 Mon Panier ({cart.length})</div>

        {cart.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 0' }}>
            <div className="empty-icon">🛒</div>
            <p>Votre panier est vide</p>
          </div>
        ) : (
          <>
            {cart.map(item => (
              <div className="cart-item" key={item.id}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    x{item.qty} × {Number(item.price).toFixed(2)} €
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>
                    {(item.price * item.qty).toFixed(2)} €
                  </span>
                  <button className="btn btn-sm btn-danger" onClick={() => removeFromCart(item.id)}>✕</button>
                </div>
              </div>
            ))}
            <div className="cart-total">
              <span>Total</span>
              <span style={{ color: 'var(--accent)' }}>{total.toFixed(2)} €</span>
            </div>
            <button className="btn" style={{ width: '100%', marginTop: '16px', justifyContent: 'center' }}
              onClick={async () => { 
                try {
                  await api.post('/api/cart/checkout', { totalAmount: total });
                  setCart([]); 
                  showAlert('Commande passée avec succès ! Email de confirmation envoyé. 🎉'); 
                } catch (err) {
                  if (err.response?.status === 401 || err.response?.status === 403) {
                    showAlert('Veuillez vous connecter pour valider votre commande.', 'error');
                  } else {
                    showAlert('Erreur lors de la validation.', 'error');
                  }
                }
              }}>
              ✅ Valider la commande
            </button>
          </>
        )}
      </div>
    </div>
  );
}
