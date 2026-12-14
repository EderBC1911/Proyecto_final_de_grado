import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MENU } from '../utils/constantes';
import Logo from './Logo';
import NotificacionesStaff from './NotificacionesStaff';
import Marca from './Marca';
import CambiarClaveModal from './CambiarClaveModal';

const iniciales = (nombre = '') =>
  nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const enReportes = pathname === '/' || pathname.startsWith('/laboratorios') || pathname.startsWith('/reportar');
  const esProfesor = usuario.rol === 'profesor';
  const [clave, setClave] = useState(false);

  const salir = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__marca">
          <Logo />
          <span className="divisor" />
          <Marca />
        </div>
        <div className="topbar__acciones">
          {!esProfesor && <NotificacionesStaff />}
          <button className="btn btn--claro btn--sm" onClick={() => setClave(true)}>Cambiar contraseña</button>
          <button className="btn btn--primario btn--sm" onClick={salir}>Cerrar sesión</button>
          <div className="avatar" title={usuario.nombre}>{iniciales(usuario.nombre)}</div>
        </div>
      </header>

      <nav className="menu">
        {MENU[usuario.rol].map((e) => (
          <NavLink
            key={e.to}
            to={e.to}
            end={e.to === '/'}
            className={({ isActive }) => `menu__link${(e.to === '/' ? enReportes : isActive) ? ' activo' : ''}`}
          >
            {e.label}
          </NavLink>
        ))}
      </nav>

      <main className="contenido"><Outlet /></main>
      <footer className="pie" />
      {clave && <CambiarClaveModal onClose={() => setClave(false)} />}
    </div>
  );
}
