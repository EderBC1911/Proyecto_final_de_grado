import { useState } from 'react';
import api, { mensajeError } from '../api/client';
import Modal from './Modal';

// Cada usuario cambia su propia contraseña (pide la actual por seguridad)
export default function CambiarClaveModal({ onClose }) {
  const [v, setV] = useState({ actual: '', nueva: '', repetir: '' });
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const cambiar = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (v.nueva.length < 8) return setError('La nueva contraseña debe tener al menos 8 caracteres');
    if (v.nueva !== v.repetir) return setError('La confirmación no coincide con la nueva contraseña');
    setGuardando(true);
    try {
      await api.put('/auth/password', { actual: v.actual, nueva: v.nueva });
      setListo(true);
    } catch (err) { setError(mensajeError(err)); setGuardando(false); }
  };

  const tipo = ver ? 'text' : 'password';
  return (
    <Modal titulo="Cambiar contraseña" onClose={onClose} ancho={440}>
      {listo ? (
        <div className="modal__cuerpo">
          <p className="mensaje mensaje--ok">Tu contraseña se cambió correctamente. Úsala la próxima vez que inicies sesión.</p>
          <div className="modal__pie"><button type="button" className="btn btn--primario" onClick={onClose}>Listo</button></div>
        </div>
      ) : (
        <form className="modal__cuerpo" onSubmit={enviar}>
          <label className="campo"><span>Contraseña actual</span>
            <input type={tipo} value={v.actual} onChange={cambiar('actual')} required autoFocus autoComplete="current-password" /></label>
          <label className="campo"><span>Nueva contraseña (mínimo 8 caracteres)</span>
            <input type={tipo} value={v.nueva} onChange={cambiar('nueva')} required minLength={8} autoComplete="new-password" /></label>
          <label className="campo"><span>Repite la nueva contraseña</span>
            <input type={tipo} value={v.repetir} onChange={cambiar('repetir')} required minLength={8} autoComplete="new-password" /></label>
          <label className="hr__check"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /><span>Mostrar contraseñas</span></label>
          {error && <p className="mensaje mensaje--error">{error}</p>}
          <div className="modal__pie">
            <button type="button" className="btn btn--claro" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn--primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Cambiar contraseña'}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
