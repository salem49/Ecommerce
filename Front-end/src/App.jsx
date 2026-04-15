import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SupplierDashboard from './pages/SupplierDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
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
  return (
    <BrowserRouter>
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="logo-icon">🛒</div>
          ShopFlow
        </div>
        <div className="nav-links">
          <NavLink to="/"           icon="🛍️" label="Boutique" />
          <NavLink to="/admin"      icon="📦" label="Produits" />
          <NavLink to="/supplier"   icon="🏭" label="Fournisseurs" />
          <NavLink to="/super-admin" icon="👑" label="Super Admin" />
        </div>
      </nav>

      <div className="container" style={{ marginTop: '32px', marginBottom: '60px' }}>
        <Routes>
          <Route path="/"           element={<ClientDashboard />} />
          <Route path="/admin"      element={<AdminDashboard />} />
          <Route path="/supplier"   element={<SupplierDashboard />} />
          <Route path="/super-admin" element={<SuperAdminDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
