import { useEffect, useMemo, useState } from 'react';
import api, { mensajeError } from '../api/client';

const JORNADAS = { manana_tarde: 'Mañana-Tarde', tarde_noche: 'Tarde-Noche', todo_dia: 'Todo el día' };

// "14:00:00" -> "2:00 pm"
const ampm = (t) => {
  if (!t) return '—';
  const [h, m] = String(t).split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const rango = (a, b) => (a && b ? `${ampm(a)} - ${ampm(b)}` : 'Sin definir');

const IconoRol = ({ rol }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    {rol === 'coordinador'
      ? <path d="M5 2h2v20H5V2zm3 1h11l-2.5 4.5L19 12H8V3z" />
      : <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z" />}
  </svg>
);
const Mini = ({ d }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M0 0" /><path d={d} /></svg>
);

// Hora y día actuales en Colombia (no dependen de la zona horaria del computador)
function ahoraColombia() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const hh = String(Number(p.hour) % 24).padStart(2, '0');
  return { dia: p.weekday, hora: `${hh}:${p.minute}` };   // dia: Mon..Sun, hora: "HH:MM"
}

// ¿Está en turno en este momento? (L-V con su horario de lunes a viernes, sábado con el de sábados, domingo nadie)
function enTurno(u, { dia, hora }) {
  let a; let b;
  if (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(dia)) { a = u.entrada_lv; b = u.salida_lv; }
  else if (dia === 'Sat') { a = u.entrada_sab; b = u.salida_sab; }
  if (!a || !b) return false;
  return hora >= String(a).slice(0, 5) && hora < String(b).slice(0, 5);
}

function Tarjeta({ u, activo }) {
  return (
    <article className={`cr__card${activo ? ' cr__card--turno' : ''}`}>
      <header>
        <span className="cr__ico"><IconoRol rol={u.rol} /></span>
        <h3>{u.nombre}</h3>
        {activo && <span className="cr__turno"><i />En turno</span>}
      </header>
      <div className="cr__cuerpo">
        <div>
          <p><b>Cargo:</b> {u.rol === 'coordinador' ? 'Coordinador de laboratorios' : 'Practicante'}</p>
          <p><b>Email:</b> <a href={`mailto:${u.correo}`}>{u.correo}</a></p>
          <p><b>Número celular:</b> {u.telefono ? <a href={`tel:${u.telefono}`}>{u.telefono}</a> : '—'}</p>
        </div>
        <div>
          <p><b>Jornada:</b> {JORNADAS[u.jornada] || 'Sin definir'}</p>
          <p><b>Lunes a Viernes:</b> {rango(u.entrada_lv, u.salida_lv)}</p>
          <p><b>Sábados:</b> {rango(u.entrada_sab, u.salida_sab)}</p>
        </div>
      </div>
    </article>
  );
}

// Comunicarse con el personal (profesor): medios de contacto, horarios y ubicación de la oficina
export default function Contacto() {
  const [lista, setLista] = useState(null);
  const [oficina, setOficina] = useState(null);
  const [vista, setVista] = useState('turno');   // 'turno' = solo quienes están ahora | 'todos'
  const [ahora, setAhora] = useState(ahoraColombia);
  const [error, setError] = useState('');

  // Se actualiza solo: así el listado cambia cuando termina o empieza un turno
  useEffect(() => {
    const t = setInterval(() => setAhora(ahoraColombia()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    api.get('/usuarios/contacto').then(({ data }) => setLista(data)).catch((e) => setError(mensajeError(e)));
    api.get('/usuarios/oficina').then(({ data }) => setOficina(data)).catch(() => {});
  }, []);

  const visibles = useMemo(
    () => (lista || []).filter((u) => vista === 'todos' || enTurno(u, ahora)),
    [lista, vista, ahora],
  );
  const coordinadores = visibles.filter((u) => u.rol === 'coordinador');
  const practicantes = visibles.filter((u) => u.rol === 'practicante');
  const NOMBRES_DIA = { Mon: 'lunes', Tue: 'martes', Wed: 'miércoles', Thu: 'jueves', Fri: 'viernes', Sat: 'sábado', Sun: 'domingo' };
  const horaTxt = ampm(`${ahora.hora}:00`);

  return (
    <section className="panel panel--ancho panel-solicitudes ct">
      <header className="ps__cabecera">
        <div>
          <h1>Medios de contacto con el personal de laboratorios</h1>
          <p>¿Problemas con un laboratorio o un préstamo? Contáctate con el personal.</p>
        </div>
      </header>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {lista && !lista.length && <p className="hr__vacio">Por ahora no hay datos de contacto registrados.</p>}

      {lista && lista.length > 0 && (
        <>
          <div className="ct__barra">
            <div className="segmentos cr__filtros ct__filtros" role="group">
              {[['turno', 'En turno ahora'], ['todos', 'Todo el personal']].map(([v, t]) => (
                <button key={v} type="button" className={`segmento${vista === v ? ' activo' : ''}`} onClick={() => setVista(v)}>{t}</button>
              ))}
            </div>
            <span className="ct__reloj">{NOMBRES_DIA[ahora.dia]}, {horaTxt}</span>
          </div>

          {vista === 'turno' && !visibles.length && (
            <p className="hr__vacio">Ahora mismo no hay personal en turno ({NOMBRES_DIA[ahora.dia]} {horaTxt}). Puedes ver los horarios de todos en «Todo el personal».</p>
          )}

          {coordinadores.length > 0 && <div className="cr__lista">{coordinadores.map((u) => <Tarjeta key={u.id} u={u} activo={enTurno(u, ahora)} />)}</div>}

          {practicantes.length > 0 && (
            <>
              {coordinadores.length > 0 && <hr className="ct__linea" />}
              <div className="cr__lista">{practicantes.map((u) => <Tarjeta key={u.id} u={u} activo={enTurno(u, ahora)} />)}</div>
            </>
          )}
        </>
      )}

      {oficina?.sede && (
        <div className="ps__bloque cr__oficina">
          <div className="ps__barra"><h2>Ubicación de la oficina del personal de laboratorios</h2></div>
          <div className="cr__sitios">
            <span><Mini d="M3 21V8l9-5 9 5v13M9 21v-6h6v6" />{oficina.sede}</span>
            {oficina.bloque && <span><Mini d="M4 21V9h7v12M13 21V4h7v17M7 13h1M7 17h1M16 8h1M16 12h1M16 16h1" />{oficina.bloque}</span>}
            {oficina.piso && <span><Mini d="M3 20h5v-5h5v-5h5V5h3" />{oficina.piso}</span>}
            {oficina.puerta && <span><Mini d="M6 21V3h12v18M3 21h18M14 12h.01" />{oficina.puerta}</span>}
          </div>
          {oficina.direccion && <p className="cr__direccion"><b>Dirección de {oficina.sede.toLowerCase()}:</b> {oficina.direccion}</p>}
        </div>
      )}
    </section>
  );
}
