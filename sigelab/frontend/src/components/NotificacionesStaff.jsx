import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ESTADOS_PRESTAMO, estadoPrestamo, fechaDia, idCorto, rangoHoras } from '../utils/prestamos';
import { avisarEquipo, soportaAvisos } from '../utils/avisosEquipo';

const INTERVALO_MS = 5000;     // misma frecuencia para préstamos y aperturas
const DURACION_AVISO_MS = 9000;
// A dónde lleva un aviso de préstamo
const destinoPrestamos = () => '/panel?seccion=prestamos';

const hace = (fecha) => {
  const min = Math.max(0, Math.round((Date.now() - new Date(fecha).getTime()) / 60000));
  if (min < 1) return 'ahora mismo';
  if (min < 60) return `hace ${min} min`;
  return `hace ${Math.floor(min / 60)} h`;
};
const lugarPrestamo = (p) => p.tipo_equipo || `el laboratorio ${p.laboratorio?.nombre}`;
const quienPide = (p) => p.contacto_nombre || p.profesor?.nombre;
const lugarApertura = (s) => `${s.laboratorio?.nombre}${s.laboratorio?.piso != null ? ` (piso ${s.laboratorio.piso})` : ''}`;

// Un aviso emergente que se cierra solo
function Aviso({ a, onCerrar, destino }) {
  useEffect(() => {
    const t = setTimeout(() => onCerrar(a.k), DURACION_AVISO_MS);
    return () => clearTimeout(t);
  }, [a.k, onCerrar]);
  return (
    <div className={`toast${a.malo ? ' toast--malo' : ''}`} role="status">
      <b>{a.titulo}</b>
      <span>{a.texto}</span>
      {a.ir && <Link to={destino} onClick={() => onCerrar(a.k)}>Ver solicitud</Link>}
      {a.accion && <button type="button" className="btn btn--claro btn--sm toast__accion" onClick={() => a.accion.fn(a.k)}>{a.accion.texto}</button>}
      <button type="button" className="toast__x" aria-label="Cerrar aviso" onClick={() => onCerrar(a.k)}>×</button>
    </div>
  );
}

// Campana para Practicante y Coordinador. Consulta cada 5 s préstamos y aperturas y avisa de TODO cambio:
// préstamo nuevo, cancelado o entregado por otra persona; apertura pedida, atendida por otro practicante o cancelada.
// Cada aviso sale dentro de la página y, si el usuario lo activó, también como notificación del equipo.
export default function NotificacionesStaff() {
  const navigate = useNavigate();
  const { usuario: yo } = useAuth();
  const [prestamos, setPrestamos] = useState([]);     // pendientes
  const [aperturas, setAperturas] = useState([]);     // pendientes
  const [abierta, setAbierta] = useState(false);
  const [avisos, setAvisos] = useState([]);
  const [permiso, setPermiso] = useState(() => (soportaAvisos() ? Notification.permission : 'no-soportado'));
  const prevPrestamos = useRef(null);   // Map id -> estado (null hasta la primera carga)
  const prevAperturas = useRef(null);   // Map id -> solicitud pendiente
  const contador = useRef(0);
  const ocupado = useRef(false);

  const cerrar = useCallback((k) => setAvisos((l) => l.filter((x) => x.k !== k)), []);
  const lanzar = useCallback((ev, sistema = true) => {
    contador.current += 1;
    setAvisos((l) => [...l.slice(-3), { ...ev, k: contador.current }]);
    if (sistema) avisarEquipo(ev.titulo, ev.texto, ev.tag, ev.ir ? () => navigate(destinoPrestamos(yo?.rol)) : undefined);
  }, [navigate, yo?.rol]);

  const atender = useCallback(async (id, k) => {
    try {
      await api.patch(`/aperturas/${id}/atender`);
    } catch (e) {
      lanzar({ titulo: 'No se pudo marcar', texto: mensajeError(e), malo: true }, false);
    }
    if (k) cerrar(k);
    cargarRef.current();
  }, [lanzar, cerrar]);

  const cargarRef = useRef(() => {});
  const cargar = useCallback(async () => {
    if (ocupado.current) return;
    ocupado.current = true;
    const eventos = [];
    try {
      // ---- Préstamos ----
      try {
        const { data: todos } = await api.get('/prestamos');
        const previo = prevPrestamos.current;
        const ahora = new Map();
        todos.forEach((p) => {
          const est = estadoPrestamo(p);   // pendiente | entregado | cancelado
          ahora.set(p.id, est);
          if (!previo) return;
          const antes = previo.get(p.id);
          const por = p.gestionadoPor;
          if (antes === undefined) {
            if (est === 'pendiente' && p.profesor?.id !== yo?.id) {
              eventos.push({
                tag: `prestamo-${p.id}`, ir: true, titulo: `Nuevo préstamo ${idCorto(p.id)}`,
                texto: `${quienPide(p)} pidió ${lugarPrestamo(p)} el ${fechaDia(p.fecha_inicio)}, ${rangoHoras(p)}`,
              });
            }
          } else if (antes !== est && por?.id !== yo?.id) {
            const quien = por ? (por.id === p.profesor?.id ? `El profesor ${por.nombre}` : por.nombre) : 'Alguien';
            if (est === 'cancelado') {
              eventos.push({
                tag: `prestamo-${p.id}-${est}`, ir: true, malo: true, titulo: `Préstamo ${idCorto(p.id)} cancelado`,
                texto: `${quien} canceló el préstamo de ${quienPide(p)} (${lugarPrestamo(p)}, ${fechaDia(p.fecha_inicio)}).`,
              });
            } else {
              eventos.push({
                tag: `prestamo-${p.id}-${est}`, ir: true, titulo: `Préstamo ${idCorto(p.id)}: ${ESTADOS_PRESTAMO[est].toLowerCase()}`,
                texto: `${quien} lo marcó como «${ESTADOS_PRESTAMO[est]}» (${quienPide(p)}, ${lugarPrestamo(p)}).`,
              });
            }
          }
        });
        prevPrestamos.current = ahora;
        setPrestamos(todos.filter((p) => estadoPrestamo(p) === 'pendiente'));
      } catch { /* se reintenta en el siguiente ciclo */ }

      // ---- Aperturas ----
      try {
        const { data: pend } = await api.get('/aperturas', { params: { estado: 'pendiente' } });
        const previo = prevAperturas.current;
        if (previo) {
          const ids = new Set(pend.map((s) => s.id));
          pend.filter((s) => !previo.has(s.id)).forEach((s) => eventos.push({
            tag: `apertura-${s.id}`, titulo: 'Un profesor espera que le abran un laboratorio',
            texto: `${s.profesor?.nombre} · ${lugarApertura(s)}`,
            accion: { texto: 'Ya abrí', fn: (k) => atender(s.id, k) },
          }));
          const idas = [...previo.values()].filter((s) => !ids.has(s.id));
          if (idas.length) {
            const [at, ca] = await Promise.all([
              api.get('/aperturas', { params: { estado: 'atendida' } }),
              api.get('/aperturas', { params: { estado: 'cancelada' } }),
            ]);
            idas.forEach((s) => {
              const hecha = at.data.find((x) => x.id === s.id);
              if (hecha) {
                if (hecha.atendidaPor?.id === yo?.id) return;
                eventos.push({
                  tag: `apertura-${s.id}-ok`, titulo: 'Laboratorio ya abierto',
                  texto: `${hecha.atendidaPor?.nombre || 'Otro practicante'} abrió ${lugarApertura(s)} para ${s.profesor?.nombre}.`,
                });
              } else if (ca.data.some((x) => x.id === s.id)) {
                eventos.push({
                  tag: `apertura-${s.id}-cancel`, malo: true, titulo: 'Apertura cancelada',
                  texto: `${s.profesor?.nombre} canceló su solicitud de apertura de ${lugarApertura(s)}.`,
                });
              }
            });
          }
        }
        prevAperturas.current = new Map(pend.map((s) => [s.id, s]));
        setAperturas(pend);
      } catch { /* se reintenta en el siguiente ciclo */ }

      if (eventos.length > 4) {
        lanzar({ tag: 'varios', titulo: 'Hay novedades en SigeLab', texto: `Tienes ${eventos.length} novedades de préstamos y aperturas.`, ir: true });
      } else {
        eventos.forEach((ev) => lanzar(ev));
      }
    } finally {
      ocupado.current = false;
    }
  }, [yo?.id, lanzar, atender]);
  cargarRef.current = cargar;

  useEffect(() => {
    cargar();
    const id = setInterval(() => cargarRef.current(), INTERVALO_MS);
    return () => clearInterval(id);
  }, [cargar]);

  const activarAvisos = async () => {
    try {
      const r = await Notification.requestPermission();
      setPermiso(r);
      if (r === 'granted') avisarEquipo('SigeLab', 'Listo: te avisaremos aquí de préstamos y aperturas.', 'prueba', () => {});
    } catch { setPermiso(Notification.permission); }
  };

  const total = prestamos.length + aperturas.length;

  return (
    <div className="campana">
      <button className="campana__boton" onClick={() => setAbierta((a) => !a)} aria-label={`Notificaciones: ${total} pendientes`} aria-expanded={abierta}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0" />
        </svg>
        {total > 0 && <span className="campana__numero">{total}</span>}
      </button>

      {abierta && (
        <div className="campana__panel">
          <p className="campana__titulo">Aperturas pendientes</p>
          {aperturas.length === 0 && <p className="campana__vacio">Nadie espera que le abran un laboratorio.</p>}
          <ul>
            {aperturas.slice(0, 5).map((s) => (
              <li key={s.id} className="campana__apertura">
                <span><b>{s.profesor?.nombre}</b><span>{lugarApertura(s)}</span><small>{hace(s.created_at)}</small></span>
                <button type="button" className="btn btn--primario btn--sm" onClick={() => atender(s.id)}>Ya abrí</button>
              </li>
            ))}
          </ul>

          <p className="campana__titulo">Préstamos pendientes</p>
          {prestamos.length === 0 && <p className="campana__vacio">No hay solicitudes nuevas.</p>}
          <ul>
            {prestamos.slice(0, 5).map((p) => (
              <li key={p.id}>
                <b>{quienPide(p)}</b>
                <span>{p.tipo_equipo || `Laboratorio ${p.laboratorio?.nombre}`} · {fechaDia(p.fecha_inicio)}</span>
                <small>{rangoHoras(p)} · {p.lugar || p.laboratorio?.nombre}</small>
              </li>
            ))}
          </ul>
          <Link to={destinoPrestamos(yo?.rol)} className="btn btn--primario btn--sm btn--ancho" onClick={() => setAbierta(false)}>Ver en el panel</Link>

          <div className="campana__equipo">
            {permiso === 'default' && (
              <>
                <p>Recibe los avisos también en este equipo, aunque tengas otra pestaña o programa al frente.</p>
                <button type="button" className="btn btn--claro btn--sm btn--ancho" onClick={activarAvisos}>Activar avisos en este equipo</button>
              </>
            )}
            {permiso === 'granted' && (
              <p className="campana__ok">✓ Avisos del equipo activados.{' '}
                <button type="button" className="enlace" onClick={() => avisarEquipo('SigeLab', 'Así se verá un aviso nuevo.', 'prueba', () => {})}>Probar</button></p>
            )}
            {permiso === 'denied' && <p>Los avisos del equipo están bloqueados. Actívalos desde el candado junto a la dirección del sitio → Notificaciones → Permitir.</p>}
            {permiso === 'no-soportado' && <p>Este navegador o esta dirección no permite avisos del equipo (necesita https o localhost).</p>}
          </div>
        </div>
      )}

      {avisos.length > 0 && (
        <div className="toasts">
          {avisos.map((a) => <Aviso key={a.k} a={a} onCerrar={cerrar} destino={destinoPrestamos(yo?.rol)} />)}
        </div>
      )}
    </div>
  );
}
