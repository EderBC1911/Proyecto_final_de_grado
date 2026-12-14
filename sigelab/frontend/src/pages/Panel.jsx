import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useConfirmar } from '../context/ConfirmContext';
import { IconoOjo, IconoPortatil } from '../components/Iconos';
import ReporteModal, { etiquetaEstado, etiquetaPrioridad, fechaCorta, objetivoDe } from '../components/ReporteModal';

const POR_PAGINA_TABLA = 8;
const POR_PAGINA_TARJETAS = 6;
const ESTADOS_PRESTAMO = { pendiente: 'Pendiente', entregado: 'Entregado', cancelado: 'Cancelado' };
const REFRESCO_MS = 10000;   // el panel se actualiza solo para que los contadores y listas estén al día
const idReporte = (id) => `RP${String(id).padStart(5, '0')}`;
const idCorto = (id) => `#${String(id).padStart(4, '0')}`;
const fechaDia = (f) => new Date(f).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
const hora = (f) => new Date(f).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true });
const rangoHoras = (p) => `${hora(p.fecha_inicio)} – ${hora(new Date(p.fecha_inicio).getTime() + p.duracion_horas * 3600000)}`;
const estadoPrestamo = (p) => (p.cancelado ? 'cancelado' : p.estado);

function IconoDocumento() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />
    </svg>
  );
}

function Paginacion({ pagina, total, onCambio }) {
  if (total <= 1) return null;
  return (
    <div className="paginacion">
      <button className="btn btn--claro btn--xs" disabled={pagina <= 1} onClick={() => onCambio(pagina - 1)}>‹ Anterior</button>
      <span>Página {pagina} de {total}</span>
      <button className="btn btn--claro btn--xs" disabled={pagina >= total} onClick={() => onCambio(pagina + 1)}>Siguiente ›</button>
    </div>
  );
}

function Segmentos({ opciones, valor, onCambio }) {
  return (
    <div className="segmentos" role="group">
      {opciones.map(([v, t, n]) => (
        <button key={v} type="button" className={`segmento${valor === v ? ' activo' : ''}`} aria-pressed={valor === v} onClick={() => onCambio(v)}>
          {t}{n !== undefined && <i>{n}</i>}
        </button>
      ))}
    </div>
  );
}

export default function Panel() {
  const { usuario } = useAuth();
  const confirmar = useConfirmar();
  const [params] = useSearchParams();
  const [seccion, setSeccion] = useState(['reportes', 'observaciones', 'prestamos'].includes(params.get('seccion')) ? params.get('seccion') : 'reportes');
  const [lab, setLab] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [reportes, setReportes] = useState([]);
  const [observaciones, setObservaciones] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [labs, setLabs] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [abierto, setAbierto] = useState(null);
  const [fReporte, setFReporte] = useState('');          // estado del reporte
  const [fObs, setFObs] = useState('todas');             // todas | sin | con
  const [fTipoPrestamo, setFTipoPrestamo] = useState('todos');   // todos | equipo | laboratorio
  const [fEstadoPrestamo, setFEstadoPrestamo] = useState('');
  const [respondiendo, setRespondiendo] = useState(null);
  const [textos, setTextos] = useState({});
  const [remarcar, setRemarcar] = useState({});

  const cargar = useCallback(async () => {
    try {
      const [r, o, p, l] = await Promise.all([
        api.get('/reportes'), api.get('/observaciones'), api.get('/prestamos'), api.get('/laboratorios'),
      ]);
      setReportes(r.data); setObservaciones(o.data); setPrestamos(p.data); setLabs(l.data);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, []);
  useEffect(() => {
    cargar();
    const id = setInterval(cargar, REFRESCO_MS);
    return () => clearInterval(id);
  }, [cargar]);
  useEffect(() => { setPagina(1); }, [seccion, lab, busqueda, fReporte, fObs, fTipoPrestamo, fEstadoPrestamo]);

  const accion = async (peticion) => {
    try { await peticion(); await cargar(); } catch (e) { setError(mensajeError(e)); }
  };

  const labDePrestamo = (p) => p.laboratorio?.id ?? p.equipo?.mesa?.laboratorio?.id;
  const q = busqueda.trim().toLowerCase();
  const coincide = (...campos) => !q || campos.some((c) => String(c ?? '').toLowerCase().includes(q));

  // Todo lo que se ve depende del laboratorio elegido
  const rLab = useMemo(() => reportes.filter((r) => !lab || String(objetivoDe(r).lab?.id) === lab), [reportes, lab]);
  const oLab = useMemo(() => observaciones.filter((o) => !lab || String(o.laboratorio?.id) === lab), [observaciones, lab]);
  const pLab = useMemo(() => prestamos.filter((p) => !lab || String(labDePrestamo(p)) === lab), [prestamos, lab]);

  const conteo = {
    sin: rLab.filter((r) => r.estado === 'sin_atender').length,
    proceso: rLab.filter((r) => r.estado === 'en_proceso').length,
    obsSin: oLab.filter((o) => !o.respuesta).length,
    obsCon: oLab.filter((o) => !!o.respuesta).length,
    presNo: pLab.filter((p) => estadoPrestamo(p) === 'pendiente').length,
    presEnt: pLab.filter((p) => estadoPrestamo(p) === 'entregado').length,
    presCan: pLab.filter((p) => estadoPrestamo(p) === 'cancelado').length,
  };

  const reportesVista = rLab.filter((r) => (!fReporte || r.estado === fReporte)
    && coincide(idReporte(r.id), objetivoDe(r).nombre, r.autor?.nombre, r.categoria));
  const obsVista = oLab.filter((o) => (fObs === 'todas' || (fObs === 'sin' ? !o.respuesta : !!o.respuesta))
    && coincide(o.texto, o.respuesta, o.autor?.nombre, o.autor?.correo));
  const presVista = pLab.filter((p) => (fTipoPrestamo === 'todos' || (fTipoPrestamo === 'equipo' ? (!!p.tipo_equipo || !!p.equipo_id) : (!p.tipo_equipo && !!p.laboratorio_id)))
    && (!fEstadoPrestamo || estadoPrestamo(p) === fEstadoPrestamo)
    && coincide(p.profesor?.nombre, p.contacto_nombre, p.lugar, p.codigo_asignatura));

  const paginar = (lista, por) => {
    const total = Math.max(1, Math.ceil(lista.length / por));
    return { total, items: lista.slice((pagina - 1) * por, pagina * por) };
  };
  const tabla = paginar(reportesVista, POR_PAGINA_TABLA);
  const obs = paginar(obsVista, POR_PAGINA_TARJETAS);
  const pres = paginar(presVista, POR_PAGINA_TARJETAS);

  const nombreLab = lab ? labs.find((l) => String(l.id) === lab)?.nombre : null;
  const reporteAbierto = abierto ? reportes.find((r) => r.id === abierto) : null;

  const borrarObs = async (o) => {
    const ok = await confirmar({
      titulo: '¿Borrar esta observación?', mensaje: `Vas a borrar la observación ${idCorto(o.id)}${o.autor?.nombre ? ` de ${o.autor.nombre}` : ''}.`,
      advertencia: `Tanto la observación como ${o.respuesta ? 'la nota suministrada' : 'cualquier nota'} se eliminarán del sistema. Esta acción no se puede deshacer.`,
      textoOk: 'Sí, borrar',
    });
    if (ok) accion(() => api.delete(`/observaciones/${o.id}`));
  };
  const enviarRespuesta = (o) => accion(async () => {
    await api.put(`/observaciones/${o.id}/respuesta`, { respuesta: textos[o.id] });
    setRespondiendo(null);
    setTextos((t) => ({ ...t, [o.id]: '' }));
  });
  const borrarPrestamo = async (p) => {
    const ok = await confirmar({
      titulo: '¿Borrar este préstamo?', mensaje: `Vas a borrar el préstamo ${idCorto(p.id)} de ${p.contacto_nombre || p.profesor?.nombre}.`,
      advertencia: 'El préstamo y su historial se eliminarán del sistema. Esta acción no se puede deshacer.', textoOk: 'Sí, borrar',
    });
    if (ok) accion(() => api.delete(`/prestamos/${p.id}`));
  };
  const actualizarPrestamo = async (p) => {
    const nuevo = remarcar[p.id] || estadoPrestamo(p);
    if (nuevo === 'cancelado' && !(await confirmar({
      tono: 'aviso', titulo: '¿Cancelar este préstamo?', mensaje: `El préstamo ${idCorto(p.id)} quedará como cancelado.`,
      advertencia: 'El profesor verá el préstamo como cancelado. Si te equivocas, puedes volver a marcarlo como «Pendiente».', textoOk: 'Sí, cancelar', textoCancelar: 'No',
    }))) return;
    await accion(() => api.patch(`/prestamos/${p.id}/estado`, { estado: nuevo }));
    setRemarcar((r) => { const { [p.id]: _, ...resto } = r; return resto; });
  };

  const TARJETAS = [
    { clave: 'reportes', titulo: 'Reportes', total: rLab.length, icono: <IconoDocumento />,
      chips: [[conteo.sin, 'sin atender', 'rojo'], [conteo.proceso, 'en proceso', 'ambar']] },
    { clave: 'observaciones', titulo: 'Observaciones', total: oLab.length, icono: <span className="stat__ojo"><IconoOjo /></span>,
      chips: [[conteo.obsSin, 'sin responder', 'ambar'], [conteo.obsCon, 'respondida', 'verde', true]] },
    { clave: 'prestamos', titulo: 'Préstamos', total: pLab.length, icono: <span className="stat__portatil"><IconoPortatil /></span>,
      chips: [[conteo.presNo, 'pendiente', 'ambar', true], [conteo.presEnt, 'entregado', 'verde', true], [conteo.presCan, 'cancelado', 'gris', true]] },
  ];

  return (
    <section className="panel panel--ancho panel-solicitudes">
      <header className="ps__cabecera">
        <div>
          <h1>Panel de solicitudes y reportes</h1>
          <p>{nombreLab ? `Laboratorio ${nombreLab}` : 'Todos los laboratorios'}</p>
        </div>
        <label className="buscador">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input type="search" placeholder="Buscar…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </label>
      </header>

      <div className="stats">
        {TARJETAS.map((t) => (
          <button key={t.clave} className={`stat${seccion === t.clave ? ' stat--activa' : ''}`} onClick={() => setSeccion(t.clave)} aria-pressed={seccion === t.clave}>
            <span className="stat__icono">{t.icono}</span>
            <span className="stat__datos">
              <b>{t.total}</b>
              <span>{t.titulo}</span>
            </span>
            <span className="stat__chips">
              {t.chips.filter(([n]) => n > 0).map(([n, texto, color, plural]) => <i key={texto} className={`chip chip--${color}`}>{n} {plural && n !== 1 ? `${texto}s` : texto}</i>)}
            </span>
          </button>
        ))}
      </div>

      <div className="labs-chips" role="group" aria-label="Laboratorio">
        <button className={`lab-chip${lab === '' ? ' activo' : ''}`} onClick={() => setLab('')}>Todos</button>
        {labs.map((l) => (
          <button key={l.id} className={`lab-chip${lab === String(l.id) ? ' activo' : ''}`} onClick={() => setLab(String(l.id))}>{l.nombre}</button>
        ))}
      </div>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {cargando && <p className="vacio">Cargando…</p>}

      {/* ---------------- REPORTES ---------------- */}
      {!cargando && seccion === 'reportes' && (
        <div className="ps__bloque">
          <div className="ps__barra">
            <h2>Reportes{nombreLab ? ` de ${nombreLab}` : ''}</h2>
            <Segmentos valor={fReporte} onCambio={setFReporte} opciones={[['', 'Todos'], ['sin_atender', 'Sin atender'], ['en_proceso', 'En proceso'], ['atendido', 'Atendidos']]} />
          </div>
          {reportesVista.length === 0 ? <p className="vacio">No hay reportes para mostrar.</p> : (
            <div className="tabla__scroll">
              <table className="tabla tabla--moderna">
                <thead><tr><th>ID</th><th>Elemento</th><th>Tipo</th><th>Fecha</th><th>Estado</th><th>Prioridad</th><th /></tr></thead>
                <tbody>
                  {tabla.items.map((r) => {
                    const o = objetivoDe(r);
                    return (
                      <tr key={r.id} className={`fila--${r.prioridad}`} onClick={() => setAbierto(r.id)}>
                        <td className="mono">{idReporte(r.id)}</td>
                        <td><b>{o.nombre}</b>{!lab && <small className="bloque">{o.lab?.nombre}</small>}</td>
                        <td>{r.categoria === 'hardware' ? 'Hardware' : 'Software'}</td>
                        <td>{fechaDia(r.created_at)}</td>
                        <td><span className={`semaforo semaforo--${r.estado}`}>{etiquetaEstado(r.estado)}</span></td>
                        <td><span className={`semaforo semaforo--p-${r.prioridad}`}>{etiquetaPrioridad(r.prioridad)}</span></td>
                        <td><button className="btn btn--primario btn--xs" onClick={(e) => { e.stopPropagation(); setAbierto(r.id); }}>Entrar</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Paginacion pagina={pagina} total={tabla.total} onCambio={setPagina} />
        </div>
      )}

      {/* ---------------- OBSERVACIONES ---------------- */}
      {!cargando && seccion === 'observaciones' && (
        <div className="ps__bloque">
          <div className="ps__barra">
            <h2>Observaciones{nombreLab ? ` de ${nombreLab}` : ''}</h2>
            <Segmentos valor={fObs} onCambio={setFObs} opciones={[['todas', 'Todas', oLab.length], ['sin', 'Sin responder', conteo.obsSin], ['con', 'Respondidas', conteo.obsCon]]} />
          </div>
          {obsVista.length === 0 ? <p className="vacio">No hay observaciones para mostrar.</p> : (
            <div className="cartas">
              {obs.items.map((o) => (
                <article key={o.id} className="carta">
                  <aside className="carta__lateral">
                    <b>Observación {idCorto(o.id)}</b>
                    <span>{o.autor?.rol === 'profesor' ? 'Profesor' : o.autor?.rol}</span>
                    <span>{o.autor?.nombre}</span>
                    <small>{o.autor?.correo}</small>
                    <small className="carta__fecha">{fechaCorta(o.created_at)}</small>
                  </aside>
                  <div className="carta__cuerpo">
                    {!nombreLab && <span className="chip chip--verde">{o.laboratorio?.nombre}</span>}
                    <p><b>Observación:</b> {o.texto}</p>
                    {o.respuesta
                      ? <p className="carta__respuesta"><b>Nota{o.respondidoPor ? ` de ${o.respondidoPor.nombre}` : ''}:</b> {o.respuesta}</p>
                      : <p className="carta__sin">Aún sin nota</p>}
                    {respondiendo === o.id && (
                      <div className="carta__editor">
                        <textarea rows={2} maxLength={300} autoFocus placeholder="Escribe tu nota…" value={textos[o.id] || ''} onChange={(e) => setTextos((t) => ({ ...t, [o.id]: e.target.value }))} />
                        <div className="fila-accion">
                          <small className="ayuda">{(textos[o.id] || '').length}/300</small>
                          <span className="grupo">
                            <button className="btn btn--claro btn--xs" onClick={() => setRespondiendo(null)}>Cancelar</button>
                            <button className="btn btn--primario btn--xs" disabled={!(textos[o.id] || '').trim()} onClick={() => enviarRespuesta(o)}>Enviar</button>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="carta__acciones">
                    <button className="btn btn--primario btn--xs" onClick={() => { setRespondiendo(o.id); setTextos((t) => ({ ...t, [o.id]: t[o.id] ?? '' })); }}>{o.respuesta ? 'Editar nota' : 'Escribir nota'}</button>
                    <button className="btn btn--claro btn--xs peligro-texto" onClick={() => borrarObs(o)}>Borrar</button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <Paginacion pagina={pagina} total={obs.total} onCambio={setPagina} />
        </div>
      )}

      {/* ---------------- PRÉSTAMOS ---------------- */}
      {!cargando && seccion === 'prestamos' && (
        <div className="ps__bloque">
          <div className="ps__barra">
            <h2>Solicitudes de préstamo{nombreLab ? ` · ${nombreLab}` : ''}</h2>
            <div className="ps__filtros">
              <Segmentos valor={fTipoPrestamo} onCambio={setFTipoPrestamo} opciones={[['todos', 'Todos'], ['equipo', 'Equipos'], ['laboratorio', 'Laboratorio']]} />
              <Segmentos valor={fEstadoPrestamo} onCambio={setFEstadoPrestamo} opciones={[['', 'Cualquier estado', pLab.length], ['pendiente', 'Pendiente', conteo.presNo], ['entregado', 'Entregado', conteo.presEnt], ['cancelado', 'Cancelado', conteo.presCan]]} />
            </div>
          </div>
          {presVista.length === 0 ? <p className="vacio">No hay solicitudes de préstamo para mostrar.</p> : (
            <div className="cartas">
              {pres.items.map((p) => {
                const est = estadoPrestamo(p);
                const lugar = p.lugar || p.laboratorio?.nombre || p.equipo?.mesa?.laboratorio?.nombre;   // dónde se usa
                return (
                  <article key={p.id} className="carta carta--prestamo">
                    <aside className="carta__lateral">
                      <b>Préstamo {idCorto(p.id)}</b>
                      <span className={`semaforo semaforo--${est}`}>{ESTADOS_PRESTAMO[est]}</span>
                      <span>{fechaDia(p.fecha_inicio)}</span>
                      <span>{rangoHoras(p)}</span>
                      <small className="carta__fecha">{p.duracion_horas} {p.duracion_horas === 1 ? 'hora' : 'horas'} de préstamo</small>
                    </aside>
                    <div className="carta__cuerpo">
                      <p><b>{p.tipo_equipo || p.equipo_id ? 'Equipo pedido' : 'Laboratorio completo'}:</b> {p.tipo_equipo || (p.equipo ? (p.equipo.etiqueta || p.equipo.nombre) : p.laboratorio?.nombre)}</p>
                      <p><b>Lugar de préstamo:</b> {lugar || '—'}</p>
                      {p.codigo_asignatura && <p><b>Asignatura:</b> {p.codigo_asignatura}</p>}
                      <p><b>Solicitante:</b> {p.contacto_nombre || p.profesor?.nombre}</p>
                      <p className="carta__contacto"><span>{p.contacto_correo || p.profesor?.correo}</span>{p.contacto_telefono && <span>{p.contacto_telefono}</span>}</p>
                    </div>
                    <div className="carta__acciones">
                      <label className="mini-select">
                        <span>Remarcar como</span>
                        <select value={remarcar[p.id] || est} onChange={(e) => setRemarcar((r) => ({ ...r, [p.id]: e.target.value }))}>
                          <option value="pendiente">Pendiente</option>
                          <option value="entregado">Entregado</option>
                          {est !== 'entregado' && <option value="cancelado">Cancelado</option>}
                        </select>
                      </label>
                      <button className="btn btn--primario btn--xs" disabled={(remarcar[p.id] || est) === est} onClick={() => actualizarPrestamo(p)}>Actualizar estado</button>
                      <button className="btn btn--claro btn--xs peligro-texto" onClick={() => borrarPrestamo(p)}>Borrar</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <Paginacion pagina={pagina} total={pres.total} onCambio={setPagina} />
        </div>
      )}

      {reporteAbierto && <ReporteModal key={reporteAbierto.id} reporte={reporteAbierto} onClose={() => setAbierto(null)} onCambio={cargar} />}
    </section>
  );
}
