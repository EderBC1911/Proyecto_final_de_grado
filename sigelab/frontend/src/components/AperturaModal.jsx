import { useState } from 'react';
import api, { mensajeError } from '../api/client';
import Modal from './Modal';

const Campana = () => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0" /><path d="M2.5 8.5A10 10 0 0 1 5 4M21.5 8.5A10 10 0 0 0 19 4" />
  </svg>
);
const Visto = () => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

// El profesor llegó a su clase y no hay un practicante: pide que le abran el laboratorio
export default function AperturaModal({ laboratorio, onClose }) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviada, setEnviada] = useState(false);

  const pedir = async () => {
    setError('');
    setEnviando(true);
    try {
      await api.post('/aperturas', { laboratorio_id: laboratorio.id });
      setEnviada(true);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal titulo="Pedir apertura" onClose={onClose}>
      <div className="modal__cuerpo">
        {enviada ? (
          <>
            <span className="alerta__icono alerta__icono--ok"><Visto /></span>
            <p className="mensaje mensaje--ok alerta__texto">
              Listo, el personal ya fue avisado. Espera frente al laboratorio, un practicante irá a abrirlo.
            </p>
            <div className="modal__pie modal__pie--centro">
              <button className="btn btn--primario" onClick={onClose}>Entendido</button>
            </div>
          </>
        ) : (
          <>
            <span className="alerta__icono"><Campana /></span>
            <p className="alerta__texto">
              ¿Quieres pedir que abran el laboratorio <strong>{laboratorio.nombre}</strong>
              {laboratorio.piso != null && <> (piso {laboratorio.piso})</>}?
              Se avisará al personal de inmediato.
            </p>
            <p className="alerta__aviso"><b>Atención:</b> esto activa una alerta para el personal. Úsalo solo si ya estás frente al laboratorio y nadie lo ha abierto.</p>
            {error && <p className="mensaje mensaje--error">{error}</p>}
            <div className="modal__pie modal__pie--centro">
              <button className="btn btn--claro" onClick={onClose}>Cancelar</button>
              <button className="btn btn--primario" onClick={pedir} disabled={enviando}>
                {enviando ? 'Avisando…' : 'Pedir'}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
