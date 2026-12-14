import { useState } from 'react';
import { mensajeError } from '../api/client';
import Modal from './Modal';

// Formulario genérico en ventana.
//  campos: [{ clave, etiqueta, tipo?: 'text' | 'date' | 'select', opciones?: [{valor, etiqueta}], ayuda?, requerido? }]
//  onGuardar(valores) debe devolver una promesa; si falla se muestra el error y la ventana sigue abierta.
export default function FormularioModal({ titulo, campos, inicial = {}, textoGuardar = 'Guardar', nota, onGuardar, onClose }) {
  const [valores, setValores] = useState(() => {
    const v = {};
    campos.forEach((c) => { v[c.clave] = inicial[c.clave] ?? (c.tipo === 'select' ? c.opciones?.[0]?.valor ?? '' : ''); });
    return v;
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (clave) => (e) => setValores((v) => ({ ...v, [clave]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await onGuardar(valores);
    } catch (err) {
      setError(mensajeError(err));
      setGuardando(false);
    }
  };

  return (
    <Modal titulo={titulo} onClose={onClose} ancho={560}>
      <form className="modal__cuerpo" onSubmit={enviar}>
        {nota && <p className="formulario__aviso">{nota}</p>}
        <div className="rejilla-campos">
          {campos.map((c) => (
            <label className="campo" key={c.clave}>
              <span>{c.etiqueta}{c.requerido && ' *'}</span>
              {c.tipo === 'select' ? (
                <select value={valores[c.clave]} onChange={cambiar(c.clave)}>
                  {c.opciones.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
                </select>
              ) : (
                <input
                  type={c.tipo === 'date' ? 'date' : 'text'}
                  value={valores[c.clave] ?? ''}
                  onChange={cambiar(c.clave)}
                  placeholder={c.ayuda}
                  required={c.requerido}
                />
              )}
            </label>
          ))}
        </div>
        {error && <p className="mensaje mensaje--error">{error}</p>}
        <div className="modal__pie">
          <button type="button" className="btn btn--claro" onClick={onClose} disabled={guardando}>Cancelar</button>
          <button type="submit" className="btn btn--primario" disabled={guardando}>{guardando ? 'Guardando…' : textoGuardar}</button>
        </div>
      </form>
    </Modal>
  );
}
