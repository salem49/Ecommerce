import { useState, useEffect } from 'react';
import api from '../api';

export default function AdminDashboard() {
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [alert, setAlert]           = useState(null);

  // Modal state
  const [showProductModal, setShowProductModal]     = useState(false);
  const [showCategoryModal, setShowCategoryModal]   = useState(false);
  const [productForm, setProductForm] = useState({ name: '', price: '', categoryId: '', supplierId: '', imageFile: null });
  const [categoryForm, setCategoryForm] = useState({ name: '' });

  function showAlert(msg, type = 'success') {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3500);
  }

  useEffect(() => {
    Promise.all([
      api.get('/products'),
      api.get('/categories'),
      api.get('/suppliers'),
    ]).then(([p, c, s]) => {
      setProducts(p.data);
      setCategories(c.data);
      setSuppliers(s.data);
    }).catch(() => showAlert('Erreur de chargement.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  async function addProduct(e) {
    e.preventDefault();
    if (!productForm.name || !productForm.price || !productForm.categoryId) {
      showAlert('Veuillez remplir tous les champs obligatoires.', 'error'); return;
    }
    try {
      const body = { name: productForm.name, price: parseFloat(productForm.price) };
      if (productForm.supplierId) body.supplier = { id: parseInt(productForm.supplierId) };
      console.log('📤 Envoi produit:', { endpoint: `/products/${productForm.categoryId}`, body });
      const res = await api.post(`/products/${productForm.categoryId}`, body);
      console.log('✅ Produit créé:', res.data);
      const cat = categories.find(c => c.id === parseInt(productForm.categoryId));
      let finalProduct = { ...res.data, category: cat };

      // Si une image a été sélectionnée, on l'uploade
      if (productForm.imageFile) {
          const formData = new FormData();
          formData.append('file', productForm.imageFile);
          await api.post(`/api/upload/product/${res.data.id}`, formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
          // L'image a été uploadée, on met à jour localement ou on refetch
          finalProduct.imageUrl = `http://localhost:8080/uploads/${res.data.id}`; // Approximatif, on recharge tous les produits pour être sûr
          api.get('/products').then(p => setProducts(p.data));
      } else {
          setProducts(prev => [...prev, finalProduct]);
      }

      setProductForm({ name: '', price: '', categoryId: '', supplierId: '', imageFile: null });
      setShowProductModal(false);
      showAlert(`Produit "${res.data.name}" ajouté avec succès !`);
    } catch (error) {
      console.error('❌ Erreur addProduct:', { status: error.response?.status, data: error.response?.data, message: error.message });
      showAlert(error.response?.data?.message || error.message || 'Erreur lors de l\'ajout du produit.', 'error');
    }
  }

  async function addCategory(e) {
    e.preventDefault();
    if (!categoryForm.name) { showAlert('Nom de catégorie requis.', 'error'); return; }
    try {
      console.log('📤 Envoi catégorie:', { name: categoryForm.name });
      const res = await api.post('/categories', { name: categoryForm.name });
      console.log('✅ Catégorie créée:', res.data);
      setCategories(prev => [...prev, res.data]);
      setCategoryForm({ name: '' });
      setShowCategoryModal(false);
      showAlert(`Catégorie "${res.data.name}" créée !`);
    } catch (error) {
      console.error('❌ Erreur addCategory:', { status: error.response?.status, data: error.response?.data, message: error.message });
      showAlert(error.response?.data?.message || error.message || 'Erreur lors de la création de la catégorie.', 'error');
    }
  }

  return (
    <div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📦</div>
          <div className="stat-info">
            <div className="stat-value">{products.length}</div>
            <div className="stat-label">Produits</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🏷️</div>
          <div className="stat-info">
            <div className="stat-value">{categories.length}</div>
            <div className="stat-label">Catégories</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">🏭</div>
          <div className="stat-info">
            <div className="stat-value">{suppliers.length}</div>
            <div className="stat-label">Fournisseurs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">💰</div>
          <div className="stat-info">
            <div className="stat-value">
              {products.length > 0
                ? (products.reduce((s, p) => s + p.price, 0) / products.length).toFixed(0) + ' €'
                : '—'}
            </div>
            <div className="stat-label">Prix moyen</div>
          </div>
        </div>
      </div>

      {/* Products table */}
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <div className="page-header">
          <div>
            <h2>📦 Gestion des Produits</h2>
            <p>Ajoutez et consultez les produits de votre catalogue.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-ghost" onClick={() => setShowCategoryModal(true)}>+ Catégorie</button>
            <button className="btn" onClick={() => setShowProductModal(true)}>+ Produit</button>
          </div>
        </div>

        {loading ? (
          <div className="loading-wrap"><div className="spinner" /><span>Chargement...</span></div>
        ) : products.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📭</div><p>Aucun produit encore.</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Prix</th>
                <th>Catégorie</th>
                <th>Fournisseur</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{p.id}</td>
                  <td style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {p.imageUrl ? <img src={p.imageUrl} alt={p.name} style={{width: 32, height: 32, borderRadius: 4, objectFit: 'cover'}} /> : <span style={{width: 32, height: 32, background: '#eee', borderRadius: 4, display: 'inline-block'}}></span>}
                    {p.name}
                  </td>
                  <td><span className="badge badge-green">{Number(p.price).toFixed(2)} €</span></td>
                  <td>{p.category ? <span className="badge badge-blue">{p.category.name}</span> : '—'}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{p.supplier?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Categories table */}
      <div className="glass-panel">
        <div className="page-header">
          <div>
            <h2>🏷️ Catégories</h2>
            <p>Liste de toutes les catégories disponibles.</p>
          </div>
        </div>
        {categories.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🏷️</div><p>Aucune catégorie.</p></div>
        ) : (
          <table>
            <thead><tr><th>#</th><th>Nom</th><th>Produits</th></tr></thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{c.id}</td>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td><span className="badge badge-gray">{products.filter(p => p.category?.id === c.id).length}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: Add Product */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>➕ Nouveau Produit</h3>
            <form onSubmit={addProduct}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom *</label>
                  <input className="input" placeholder="Ex: iPhone 15" value={productForm.name}
                    onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Prix (€) *</label>
                  <input className="input" type="number" step="0.01" placeholder="Ex: 999.99" value={productForm.price}
                    onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Catégorie *</label>
                  <select className="input" value={productForm.categoryId}
                    onChange={e => setProductForm(f => ({ ...f, categoryId: e.target.value }))}>
                    <option value="">-- Choisir --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Fournisseur</label>
                  <select className="input" value={productForm.supplierId}
                    onChange={e => setProductForm(f => ({ ...f, supplierId: e.target.value }))}>
                    <option value="">-- Optionnel --</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '12px' }}>
                <label>Image du produit</label>
                <input type="file" className="input" accept="image/*"
                  onChange={e => setProductForm(f => ({ ...f, imageFile: e.target.files[0] }))} />
              </div>
              <div className="modal-actions" style={{ marginTop: '16px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowProductModal(false)}>Annuler</button>
                <button type="submit" className="btn">Créer le produit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Category */}
      {showCategoryModal && (
        <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>🏷️ Nouvelle Catégorie</h3>
            <form onSubmit={addCategory}>
              <div className="form-group">
                <label>Nom de la catégorie *</label>
                <input className="input" placeholder="Ex: Électronique" value={categoryForm.name}
                  onChange={e => setCategoryForm({ name: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowCategoryModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-success">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
