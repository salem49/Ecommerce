import { useState, useEffect } from 'react';
import api from '../api';

const ROLES = ['CLIENT', 'ADMIN', 'SUPPLIER', 'SUPER_ADMIN'];

const roleColors = {
  CLIENT: 'badge-gray',
  ADMIN: 'badge-blue',
  SUPPLIER: 'badge-yellow',
  SUPER_ADMIN: 'badge-red',
};

export default function SuperAdminDashboard() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [alert, setAlert]       = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]         = useState({ username: '', email: '', role: 'CLIENT' });
  const [editingRole, setEditingRole] = useState({}); // { userId: newRole }

  function showAlert(msg, type = 'success') {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3500);
  }

  useEffect(() => {
    api.get('/api/superadmin/users')
      .then(res => setUsers(res.data))
      .catch((err) => {
          if(err.response?.status === 403) {
              showAlert('Accès refusé. Vous devez être Super Admin.', 'error');
          } else {
              showAlert('Impossible de charger les utilisateurs.', 'error');
          }
      })
      .finally(() => setLoading(false));
  }, []);

  async function createUser(e) {
    e.preventDefault();
    if (!form.username || !form.email) { showAlert('Nom et email requis.', 'error'); return; }
    try {
      const res = await api.post('/users', { username: form.username, email: form.email, role: form.role });
      setUsers(prev => [...prev, res.data]);
      setForm({ username: '', email: '', role: 'CLIENT' });
      setShowModal(false);
      showAlert(`Utilisateur "${res.data.username}" créé !`);
    } catch {
      showAlert('Erreur lors de la création.', 'error');
    }
  }

  function roleCounts() {
    return ROLES.reduce((acc, r) => {
      acc[r] = users.filter(u => u.role === r).length;
      return acc;
    }, {});
  }

  const counts = roleCounts();

  return (
    <div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">👤</div>
          <div className="stat-info">
            <div className="stat-value">{users.length}</div>
            <div className="stat-label">Utilisateurs total</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🙋</div>
          <div className="stat-info">
            <div className="stat-value">{counts.CLIENT || 0}</div>
            <div className="stat-label">Clients</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">🏭</div>
          <div className="stat-info">
            <div className="stat-value">{counts.SUPPLIER || 0}</div>
            <div className="stat-label">Fournisseurs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">👑</div>
          <div className="stat-info">
            <div className="stat-value">{(counts.ADMIN || 0) + (counts.SUPER_ADMIN || 0)}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>
      </div>

      <div className="glass-panel">
        <div className="page-header">
          <div>
            <h2>👑 Gestion des Utilisateurs</h2>
            <p>Gérez les comptes et les rôles de tous les utilisateurs.</p>
          </div>
          <button className="btn" onClick={() => setShowModal(true)}>+ Utilisateur</button>
        </div>

        {loading ? (
          <div className="loading-wrap"><div className="spinner" /><span>Chargement...</span></div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <p>Aucun utilisateur enregistré.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nom d'utilisateur</th>
                <th>Email</th>
                <th>Rôle actuel</th>
                <th>Changer le rôle</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{u.id}</td>
                  <td style={{ fontWeight: 600 }}>{u.username}</td>
                  <td style={{ color: 'var(--text-sub)' }}>{u.email || '—'}</td>
                  <td>
                    <span className={`badge ${roleColors[u.role] || 'badge-gray'}`}>
                      {u.role || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <select
                        className="input"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
                        value={editingRole[u.id] ?? u.role ?? ''}
                        onChange={e => setEditingRole(prev => ({ ...prev, [u.id]: e.target.value }))}
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button
                        className="btn btn-sm"
                        disabled={!editingRole[u.id] || editingRole[u.id] === u.role}
                        onClick={async () => {
                          const newRole = editingRole[u.id];
                          try {
                            await api.put(`/api/superadmin/users/${u.id}/role`, `"${newRole}"`, {
                                headers: { 'Content-Type': 'application/json' }
                            });
                            setUsers(prev => prev.map(user => user.id === u.id ? { ...user, role: newRole } : user));
                            setEditingRole(prev => { const n = { ...prev }; delete n[u.id]; return n; });
                            showAlert(`Rôle de ${u.username} mis à jour : ${newRole}`);
                          } catch (err) {
                            showAlert('Erreur lors de la mise à jour du rôle.', 'error');
                          }
                        }}
                      >
                        ✓ Appliquer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>➕ Nouvel Utilisateur</h3>
            <form onSubmit={createUser}>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label>Nom d'utilisateur *</label>
                <input className="input" placeholder="Ex: jean_dupont" value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
              </div>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label>Email *</label>
                <input className="input" type="email" placeholder="Ex: jean@mail.com" value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label>Rôle</label>
                <select className="input" value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
