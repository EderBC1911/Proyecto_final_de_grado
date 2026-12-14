import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { mensajeError } from '../api/client';
import Logo from '../components/Logo';
import Marca from '../components/Marca';
import { useAuth } from '../context/AuthContext';
import { DOMINIO_CORREO } from '../utils/constantes';

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [usuarioInput, setUsuarioInput] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      // Se escribe "nombre.apellido" y se completa el dominio institucional
      const limpio = usuarioInput.trim();
      const correo = limpio.includes('@') ? limpio : `${limpio}${DOMINIO_CORREO}`;
      await login(correo, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login">
      <div className="login__contenido">
      <img className="login__mascota" src="/mascota-sigelab.png" alt="" aria-hidden="true" />
      <div className="login__tarjeta">
        <div className="login__cabecera">
          <Logo />
          <span className="divisor" />
          <Marca />
        </div>

        <form className="login__form" onSubmit={enviar}>
          <h1>Iniciar sesión</h1>

          <label className="campo">
            <span>Usuario</span>
            <input
              value={usuarioInput}
              onChange={(e) => setUsuarioInput(e.target.value)}
              placeholder="nombre.apellido"
              autoComplete="username"
              autoFocus
              required
            />
          </label>

          <label className="campo">
            <span>Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="mensaje mensaje--error">{error}</p>}

          <button className="btn btn--primario btn--ancho" disabled={cargando}>
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}
