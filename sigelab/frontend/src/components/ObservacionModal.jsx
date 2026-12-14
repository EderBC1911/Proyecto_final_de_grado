import { useState } from 'react';
import api, { mensajeError } from '../api/client';
import Modal from './Modal';

const MAX = 300;

export default function ObservacionModal({ laboratorio, onClose }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviada, setEnviada] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await api.post('/observaciones', { laboratorio_id: laboratorio.id, texto });
      setEnviada(true);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal titulo={`Observación · ${laboratorio.nombre}`} onClose={onClose}>
      {enviada ? (
        <div className="modal__cuerpo">
          <p className="mensaje mensaje--ok">Observación enviada. El personal podrá gestionarla.</p>
          <div className="modal__pie">
            <button className="btn btn--primario" onClick={onClose}>Listo</button>
          </div>
        </div>
      ) : (
        <form className="modal__cuerpo" onSubmit={enviar}>
          <label className="campo">
            <span>Escribe tu observación sobre este laboratorio</span>
            <textarea
              rows={5}
              maxLength={MAX}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              autoFocus
            />
            <small className="contador">{texto.length}/{MAX}</small>
          </label>
          {error && <p className="mensaje mensaje--error">{error}</p>}
          <div className="modal__pie">
            <button type="button" className="btn btn--claro" onClick={onClose}>Cancelar</button>
            <button className="btn btn--primario" disabled={enviando || !texto.trim()}>
              {enviando ? 'Enviando…' : 'Enviar'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
