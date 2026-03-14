import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Link2, Layout, FileText } from 'lucide-react';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import './index.css';

function Navbar() {
  return (
    <header className="navbar">
      <div className="nav-inner page-wrapper">
        <NavLink to="/" className="nav-logo">
          <Link2 size={28} color="var(--accent-cyan)" />
          Short<span>URL</span>
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>
            <Layout size={16} style={{ marginBottom: -2, marginRight: 6 }} />
            Home
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <Layout size={16} style={{ marginBottom: -2, marginRight: 6 }} />
            Dashboard
          </NavLink>
          <a
            href="http://localhost:5000/api-docs"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            <FileText size={16} style={{ marginBottom: -2, marginRight: 6 }} />
            API Docs
          </a>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
      <footer style={{ marginTop: '10rem', padding: '4rem 0', textAlign: 'center', borderTop: '1px solid var(--border-glass)' }}>
        <p style={{ color: 'var(--text-ghost)', fontSize: '0.9rem' }}>
          &copy; 2026 ShortURL. Built with ⚡ High-Performance Architecture.
        </p>
      </footer>
    </BrowserRouter>
  );
}
