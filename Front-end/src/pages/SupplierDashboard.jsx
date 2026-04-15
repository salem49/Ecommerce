import { useState, useEffect } from 'react';
import api from '../api';

export default function SupplierDashboard() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [alert, setAlert]         = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState({ name: '', contact: '', email: '' });

  function showAlert(msg, type = 'success') {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3500);
  }

  useEffect(() => {
    Promise.all([api.get('/suppliers'), api.get('/products')])
      .then(([s, p]) => {
        console.log('✅ Fournisseurs chargés:', s.data);
        console.log('✅ Produits chargés:', p.data);
        setSuppliers(s.data);
        setProducts(p.data);
      })
      .catch(err => {
        console.error('❌ Erreur chargement:', err.response?.data || err.message);
        showAlert('Erreur de chargement des fournisseurs.', 'error');
      })
      .finally(() => setLoading(false));
  }, []);

  async function addSupplier(e) {
    e.preventDefault();
    if (!form.name) { showAlert('Le nom est requis.', 'error'); return; }
    try {
      console.log('📤 Envoi:', { name: form.name, contact: form.contact, email: form.email });
      const res = await api.post('/suppliers', { name: form.name, contact: form.contact, email: form.email });
      console.log('✅ Réponse:', res.data);
      setSuppliers(prev => [...prev, res.data]);
      setForm({ name: '', contact: '', email: '' });
      setShowModal(false);
      showAlert(`Fournisseur "${res.data.name}" ajouté !`);
    } catch (error) {
      console.error('❌ Erreur addSupplier:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      showAlert(error.response?.data?.message || error.message || 'Erreur lors de l\'ajout.', 'error');
    }
  }

  return (
    <div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon yellow">🏭</div>
          <div className="stat-info">
            <div className="stat-value">{suppliers.length}</div>
            <div className="stat-label">Fournisseurs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">📦</div>
          <div className="stat-info">
            <div className="stat-value">{products.filter(p => p.supplier).length}</div>
            <div className="stat-label">Produits liés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{suppliers.length}</div>
            <div className="stat-label">Actifs</div>
          </div>
        </div>
      </div>

      <div className="glass-panel">
        <div className="page-header">
          <div>
            <h2>🏭 Gestion des Fournisseurs</h2>
            <p>Consultez et gérez vos partenaires fournisseurs.</p>
          </div>
          <button className="btn" onClick={() => setShowModal(true)}>+ Fournisseur</button>
        </div>

        {loading ? (
          <div className="loading-wrap"><div className="spinner" /><span>Chargement...</span></div>
        ) : suppliers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏭</div>
            <p>Aucun fournisseur enregistré. Ajoutez-en un pour commencer.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Produits</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map(s => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{s.id}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td style={{ color: 'var(--text-sub)' }}>{s.contact || '—'}</td>
                  <td style={{ color: 'var(--text-sub)' }}>{s.email || '—'}</td>
                  <td>
                    <span className="badge badge-blue">
                      {products.filter(p => p.supplier?.id === s.id).length} produit(s)
                    </span>
                  </td>
                  <td><span className="badge badge-green">Actif</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>🏭 Nouveau Fournisseur</h3>
            <form onSubmit={addSupplier}>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label>Nom *</label>
                <input className="input" placeholder="Ex: Apple Inc." value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label>Personne de contact</label>
                <input className="input" placeholder="Ex: Jean Martin" value={form.contact}
                  onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} />
              </div>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label>Email</label>
                <input className="input" type="email" placeholder="Ex: contact@apple.com" value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-success">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
