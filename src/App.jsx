import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext.jsx'
import Auth from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Products from './pages/Products.jsx'
import Movements from './pages/Movements.jsx'
import Reports from './pages/Reports.jsx'

// Navegación principal. Mobile-first: los dueños usan celular.
const navItems = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/productos', label: 'Productos' },
  { to: '/movimientos', label: 'Movimientos' },
  { to: '/reportes', label: 'Reportes' },
]

export default function App() {
  const { session, loading } = useAuth()

  // Esperamos a que se resuelva la sesión inicial antes de decidir qué mostrar.
  if (loading) {
    return <p className="auth-loading">Cargando…</p>
  }

  // Sin sesión: pantalla de autenticación (login / registro).
  if (!session) {
    return <Auth />
  }

  // Con sesión: router normal con las páginas de inventario.
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <strong>Inventario MV</strong>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/productos" element={<Products />} />
            <Route path="/movimientos" element={<Movements />} />
            <Route path="/reportes" element={<Reports />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <nav className="app-nav">
          {navItems.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end}>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </BrowserRouter>
  )
}
