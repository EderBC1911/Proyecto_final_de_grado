import { useCallback, useEffect, useState } from 'react';
import api, { mensajeError } from '../api/client';
import { ETIQUETA_ELEMENTO, nombreMesa } from '../utils/mapa';
import { IconoComponente, IconoElemento, IconoPC, IconoPortatil } from './Iconos';
import Modal from './Modal';
import ReporteModal, { etiquetaEstado, etiquetaPrioridad, fechaCorta } from './ReporteModal';
import { etiquetaComponente } from '../utils/fallas';

const ESTADO = { operativo: 'Operativo', con_fallas: 'Con fallas', fuera_de_servicio: 'Fuera de servicio' };
const PERIFERICOS = [
  ['pantalla', 'Pantalla', 'estado_pantalla'], ['raton', 'Ratón', 'estado_raton'], ['teclado', 'Teclado', 'estado_teclado'],
  ['torre', 'PC', 'estado_pc'], ['internet', 'Internet', 'estado_internet'],
];

// "2024-03-01" -> "01/03/2024" (sin pasar por Date para no correr el día por la zona horaria)
const fecha = (f) => {
  const m = String(f || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};
const v = (x) => (x === null || x === undefined || x === '' ? '—' : x);

function Estado({ valor }) {
  return <span className={`insp__estado insp__estado--${valor}`}>{ESTADO[valor] || valor}</span>;
}
const Fila = ({ k, children }) => <p><b>{k}:</b> {children}</p>;

// Inspeccionar información de un equipo o elemento (solo lectura)
export default function DetalleModal({ tipo, id, onClose }) {
  const esEquipo = tipo === 'equipo';
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [reportes, setReportes] = useState(null);      // reportes de este equipo o elemento
  const [verReporte, setVerReporte] = useState(null);

  const cargarReportes = useCallback(async () => {
    try {
      const { data } = await api.get('/reportes', { params: { [esEquipo ? 'equipo_id' : 'elemento_id']: id } });
      setReportes(data);
    } catch { setReportes([]); }
  }, [esEquipo, id]);
  useEffect(() => { cargarReportes(); }, [cargarReportes]);

  // Resumen de "en qué se reportó": componentes de hardware o el fallo indicado
  const motivo = (r) => {
    const d = r.detalle || {};
    if (Array.isArray(d.componentes) && d.componentes.length) {
      return d.componentes.map((c) => `${etiquetaComponente(c.tipo, esPortatil)}${c.falla ? `: ${c.falla}` : ''}`).join(' · ');
    }
    return d.fallo_comun || d.falla || '';
  };

  useEffect(() => {
    api.get(`/${esEquipo ? 'equipos' : 'elementos'}/${id}`)
      .then(({ data }) => setDatos(data))
      .catch((e) => setError(mensajeError(e)));
  }, [esEquipo, id]);

  const esPortatil = esEquipo && datos?.mesa?.lado === 'portatiles';
  const nombreGrande = datos ? (esEquipo ? (datos.etiqueta || datos.nombre) : ETIQUETA_ELEMENTO[datos.tipo]) : '';

  return (
    <>
    <Modal titulo="Inspeccionar información" onClose={onClose} ancho="780px">
      <div className="modal__cuerpo insp">
        {error && <p className="mensaje mensaje--error">{error}</p>}
        {!datos && !error && <p className="vacio">Cargando…</p>}

        {datos && (
          <>
            <div className="insp__arriba">
              <div className="insp__ficha">
                <div className="insp__icono">
                  {esEquipo ? (esPortatil ? <IconoPortatil /> : <IconoPC />) : <IconoElemento tipo={datos.tipo} />}
                </div>
                <h3>{esEquipo ? 'Equipo' : 'Elemento'}</h3>
                <h3 className="insp__nombre">{nombreGrande}</h3>
                <span className="insp__general">Estado general: <Estado valor={datos.estado_general} /></span>
              </div>

              <div className="insp__datos">
                {esEquipo ? (
                  <>
                    <Fila k="Nombre del equipo">{v(datos.nombre)}</Fila>
                    <Fila k="Código UniSB">{v(datos.codigo_unisb)}</Fila>
                    <Fila k="MAC">{v(datos.mac_address)}</Fila>
                    <Fila k="Fecha de instalación">{fecha(datos.fecha_instalacion)}</Fila>
                    <Fila k="Lab. ubicado">{v(datos.mesa?.laboratorio?.nombre)}</Fila>
                    {!esPortatil && <Fila k="Mesa ubicada">{datos.mesa ? nombreMesa(datos.mesa) : '—'}</Fila>}
                    <Fila k="Usuarios">{datos.cuentas?.length ? '' : '—'}</Fila>
                    {datos.cuentas?.length > 0 && <ul className="insp__lista">{datos.cuentas.map((u) => <li key={u.id}>{u.nombre}</li>)}</ul>}
                  </>
                ) : (
                  <>
                    <Fila k="Nombre del elemento">{v(datos.nombre)}</Fila>
                    <Fila k="Código UniSB">{v(datos.codigo_unisb)}</Fila>
                    <Fila k="Fecha de instalación">{fecha(datos.fecha_instalacion)}</Fila>
                    <Fila k="Lab. ubicado">{v(datos.laboratorio?.nombre)}</Fila>
                    <Fila k="Marca">{v(datos.marca)}</Fila>
                    <Fila k="Descripción corta">{v(datos.descripcion_corta)}</Fila>
                  </>
                )}
              </div>

              {esEquipo && (
                <div className="insp__datos insp__datos--der">
                  <Fila k="Marca">{v(datos.marca)}</Fila>
                  <Fila k="SO">{v(datos.sistema_operativo)}</Fila>
                  <Fila k="Procesador">{v(datos.procesador)}</Fila>
                  <Fila k="RAM">{v(datos.ram)}</Fila>
                  <Fila k="Gráfica">{v(datos.grafica)}</Fila>
                  <Fila k="Disco">{v(datos.disco)}</Fila>
                  <Fila k="Tipo">{v(datos.tipo)}</Fila>
                  <Fila k="Capacidad">{v(datos.capacidad)}</Fila>
                </div>
              )}

              {!esEquipo && (
                <div className="insp__caja insp__caja--reportes">
                  <h4>Cantidad de reportes</h4>
                  <span className="insp__circulo">{datos.cantidad_reportes ?? 0}</span>
                </div>
              )}
            </div>

            {esEquipo && (
              <div className="insp__abajo">
                <div className="insp__caja">
                  <h4>Estado de periféricos</h4>
                  <ul className="insp__perifericos">
                    {PERIFERICOS.map(([icono, etiquetaBase, campo]) => (
                      <li key={campo}>
                        <span className="insp__pico"><IconoComponente clave={icono} portatil={esPortatil} /></span>
                        <b>{esPortatil ? etiquetaComponente(icono, true) : etiquetaBase}:</b> <Estado valor={datos[campo]} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="insp__caja">
                  <h4>Programas instalados</h4>
                  {datos.programas?.length ? (
                    <ul className="insp__programas">
                      {datos.programas.map((p) => <li key={p.id}>{p.nombre}{p.version ? ` ${p.version}` : ''}</li>)}
                    </ul>
                  ) : <p className="insp__vacio">Sin programas registrados.</p>}
                </div>
                <div className="insp__caja insp__caja--reportes">
                  <h4>Cantidad de reportes</h4>
                  <span className="insp__circulo">{datos.cantidad_reportes ?? 0}</span>
                </div>
              </div>
            )}
          </>
        )}

        {datos && (
          <div className="insp__reportes">
            <h4>En qué se ha reportado ({reportes?.length ?? '…'})</h4>
            {reportes && reportes.length === 0 && <p className="insp__vacio">Todavía no tiene reportes.</p>}
            {reportes && reportes.length > 0 && (
              <ul>
                {reportes.map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => setVerReporte(r)}>
                      <span className="insp__rfila">
                        <b>{r.categoria === 'software' ? 'Software' : 'Hardware'}</b>
                        <i className={`chip chip--${r.estado === 'atendido' ? 'verde' : r.estado === 'en_proceso' ? 'ambar' : 'rojo'}`}>{etiquetaEstado(r.estado)}</i>
                        <i className="chip">Prioridad {etiquetaPrioridad(r.prioridad).toLowerCase()}</i>
                        <small>{fechaCorta(r.created_at)}</small>
                      </span>
                      {motivo(r) && <span className="insp__rmotivo">{motivo(r)}</span>}
                      <span className="insp__rdesc">{r.descripcion}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="modal__pie insp__pie"><button className="btn btn--primario" onClick={onClose}>OK</button></div>
      </div>
    </Modal>
    {verReporte && <ReporteModal reporte={verReporte} onClose={() => setVerReporte(null)} onCambio={async () => { await cargarReportes(); setVerReporte(null); }} />}
    </>
  );
}
