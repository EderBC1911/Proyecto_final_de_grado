import { useState } from 'react';
import api, { mensajeError } from '../api/client';
import { PRIORIDADES, etiquetaComponente } from '../utils/fallas';
import { ETIQUETA_ELEMENTO } from '../utils/mapa';
import Modal from './Modal';
import { useConfirmar } from '../context/ConfirmContext';

export const ESTADOS_REPORTE = [
  { valor: 'sin_atender', etiqueta: 'Sin atender' },
  { valor: 'en_proceso', etiqueta: 'En proceso' },
  { valor: 'atendido', etiqueta: 'Atendido' },
];
export const etiquetaPrioridad = (v) => PRIORIDADES.find((p) => p.valor === v)?.etiqueta || v;
export const etiquetaEstado = (v) => ESTADOS_REPORTE.find((e) => e.valor === v)?.etiqueta || v;
export const fechaCorta = (f) => (f ? new Date(f).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

export const objetivoDe = (r) => (r.equipo
  ? { nombre: r.equipo.etiqueta || r.equipo.nombre, codigo: r.equipo.codigo_unisb, lab: r.equipo.mesa?.laboratorio }
  : { nombre: r.elemento?.nombre || ETIQUETA_ELEMENTO[r.elemento?.tipo], codigo: r.elemento?.codigo_unisb, lab: r.elemento?.laboratorio });

// Detalle de un reporte: estado, nota del personal y borrado
export default function ReporteModal({ reporte, onClose, onCambio }) {
  const confirmar = useConfirmar();
  const [estado, setEstado] = useState(reporte.estado);
  const [respuesta, setRespuesta] = useState(reporte.respuesta || '');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const obj = objetivoDe(reporte);
  const d = reporte.detalle || {};

  const correr = async (peticion, mensaje) => {
    setOcupado(true); setError(''); setAviso('');
    try {
      await peticion();
      setAviso(mensaje);
      await onCambio();
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async () => {
    if (!(await confirmar({
      titulo: '¿Eliminar este reporte?', mensaje: 'Vas a eliminar el reporte y su historial.',
      advertencia: 'Esta acción no se puede deshacer: el reporte dejará de existir en el sistema.', textoOk: 'Sí, eliminar',
    }))) return;
    setOcupado(true); setError('');
    try {
      await api.delete(`/reportes/${reporte.id}`);
      await onCambio();
      onClose();
    } catch (e) {
      setError(mensajeError(e));
      setOcupado(false);
    }
  };

  return (
    <Modal titulo={`Reporte #${reporte.id}`} onClose={onClose} ancho={620}>
      <div className="modal__cuerpo">
        <dl className="datos">
          <div><dt>{reporte.equipo ? 'Equipo' : 'Componente'}</dt><dd>{obj.nombre}{obj.codigo ? ` (${obj.codigo})` : ''}</dd></div>
          <div><dt>Laboratorio</dt><dd>{obj.lab?.nombre || '—'}</dd></div>
          <div><dt>Categoría</dt><dd>{reporte.categoria === 'hardware' ? 'Hardware' : 'Software'}</dd></div>
          <div><dt>Prioridad</dt><dd><span className={`etiqueta etiqueta--${reporte.prioridad}`}>{etiquetaPrioridad(reporte.prioridad)}</span></dd></div>
          <div><dt>Reportado por</dt><dd>{reporte.autor?.nombre}</dd></div>
          <div><dt>Fecha</dt><dd>{fechaCorta(reporte.created_at)}</dd></div>
        </dl>

        {Array.isArray(d.componentes) && d.componentes.length > 0 && (
          <div>
            <h3 className="datos__subtitulo">Componentes con falla</h3>
            <ul className="lista-simple">
              {d.componentes.map((c) => (
                <li key={c.tipo}><b>{etiquetaComponente(c.tipo, reporte.equipo?.mesa?.lado === 'portatiles')}:</b> {c.falla || 'sin detalle'}</li>
              ))}
            </ul>
          </div>
        )}
        {(d.fallo_comun || d.falla) && <p><b>Fallo indicado:</b> {d.fallo_comun || d.falla}</p>}

        <div>
          <h3 className="datos__subtitulo">Descripción</h3>
          <p className="texto-largo">{reporte.descripcion}</p>
        </div>

        <label className="campo">
          <span>Estado del reporte</span>
          <div className="fila-accion">
            <select value={estado} onChange={(e) => setEstado(e.target.value)}>
              {ESTADOS_REPORTE.map((s) => <option key={s.valor} value={s.valor}>{s.etiqueta}</option>)}
            </select>
            <button className="btn btn--claro btn--sm" disabled={ocupado || estado === reporte.estado}
              onClick={() => correr(() => api.patch(`/reportes/${reporte.id}/estado`, { estado }), 'Estado actualizado.')}>
              Cambiar estado
            </button>
          </div>
          {reporte.atendidoPor && <small className="ayuda">Atiende: {reporte.atendidoPor.nombre}</small>}
        </label>

        <label className="campo">
          <span>Nota del personal</span>
          <textarea rows={3} maxLength={500} value={respuesta} onChange={(e) => setRespuesta(e.target.value)}
            placeholder="Escribe qué se hizo o qué se hará con este reporte" />
          <div className="fila-accion">
            <small className="ayuda">
              {reporte.respuesta && reporte.respondidoPor ? `Nota de ${reporte.respondidoPor.nombre} · ${fechaCorta(reporte.respondido_at)}` : `${respuesta.length}/500`}
            </small>
            <button type="button" className="btn btn--primario btn--sm" disabled={ocupado || !respuesta.trim() || respuesta.trim() === reporte.respuesta}
              onClick={() => correr(() => api.put(`/reportes/${reporte.id}/respuesta`, { respuesta }), 'Nota guardada.')}>
              Guardar nota
            </button>
          </div>
        </label>

        {error && <p className="mensaje mensaje--error">{error}</p>}
        {aviso && <p className="mensaje mensaje--ok">{aviso}</p>}
        <div className="modal__pie">
          <button className="btn btn--claro peligro-texto" onClick={eliminar} disabled={ocupado}>Eliminar reporte</button>
          <button className="btn btn--oscuro" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </Modal>
  );
}
