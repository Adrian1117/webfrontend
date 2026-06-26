import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  IconDashboard,
  IconPacientes,
  IconCitas,
  IconHistorial,
  IconChat,
  IconLogout,
} from './Icons';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: IconDashboard, roles: ['admin', 'doctor', 'recepcionista'] },
  { to: '/pacientes', label: 'Pacientes', icon: IconPacientes, roles: ['admin', 'doctor', 'recepcionista'] },
  { to: '/citas', label: 'Citas', icon: IconCitas, roles: ['admin', 'doctor', 'recepcionista', 'paciente'] },
  { to: '/historial', label: 'Historial clínico', icon: IconHistorial, roles: ['admin', 'doctor', 'paciente'] },
  { to: '/chatbot', label: 'Asistente virtual', icon: IconChat, roles: ['admin', 'doctor', 'recepcionista', 'paciente'] },
];

export default function AppLayout({ children }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const itemsVisibles = NAV_ITEMS.filter((item) => item.roles.includes(usuario?.role));
  const inicial = usuario?.nombre?.charAt(0)?.toUpperCase() || '?';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">CO</div>
          <div className="sidebar-brand-text">
            Centro Odontológico
            <span>Sistema de gestión</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {itemsVisibles.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{inicial}</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">
                {usuario?.nombre} {usuario?.apellido}
              </div>
              <div className="sidebar-user-role">{usuario?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <IconLogout /> Cerrar sesión
            </span>
          </button>
        </div>
      </aside>

      <main className="main">{children}</main>
    </div>
  );
}
