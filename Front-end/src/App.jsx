import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SupplierDashboard from './pages/SupplierDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Auth from './pages/Auth';
import './index.css';

function NavLink({ to, icon, label }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link to={to} className={`nav-link ${active ? 'active' : ''}`}>
      <span>{icon}</span> {label}
    </Link>
  );
}

function App() {
  const token = localStorage.getItem('token');
  let userRole = null;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      userRole = payload.role; // ex: "ROLE_ADMIN", "ROLE_SUPER_ADMIN"
    } catch (e) { console.error(e); }
  }

  const isAdmin = userRole === 'ROLE_ADMIN' || userRole === 'ROLE_SUPER_ADMIN';
  const isSupplier = userRole === 'ROLE_SUPPLIER' || userRole === 'ROLE_SUPER_ADMIN';
  const isSuperAdmin = userRole === 'ROLE_SUPER_ADMIN';

  return (
    <BrowserRouter>
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="logo-icon">✨</div>
          ShopFlow
        </div>
        <div className="nav-links">
          <NavLink to="/"           icon="🛍️" label="Boutique" />
          {isAdmin && <NavLink to="/admin"      icon="📦" label="Produits" />}
          {isSupplier && <NavLink to="/supplier"   icon="🏭" label="Fournisseurs" />}
          {isSuperAdmin && <NavLink to="/super-admin" icon="👑" label="Super Admin" />}
          {localStorage.getItem('token') ? (
            <button className="nav-link" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit' }} onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}><span>🚪</span> Déconnexion</button>
          ) : (
            <NavLink to="/login" icon="🔑" label="Connexion" />
          )}
        </div>
      </nav>

      <div className="container" style={{ marginTop: '32px', marginBottom: '60px' }}>
        <Routes>
          <Route path="/"           element={<ClientDashboard />} />
          {isAdmin && <Route path="/admin"      element={<AdminDashboard />} />}
          {isSupplier && <Route path="/supplier"   element={<SupplierDashboard />} />}
          {isSuperAdmin && <Route path="/super-admin" element={<SuperAdminDashboard />} />}
          <Route path="/login"      element={<Auth />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
