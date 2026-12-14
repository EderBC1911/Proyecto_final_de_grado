import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { mensajeError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { IconoBasura, IconoLapiz } from '../components/Iconos';
import { useConfirmar } from '../context/ConfirmContext';

const JORNADAS = {
  manana_tarde: 'Mañana-Tarde',
  tarde_noche: 'Tarde-Noche',
  todo_dia: 'Todo el día',
};
// Horarios sugeridos al elegir la jornada (se pueden cambiar)
const HORARIO_POR_JORNADA = {
  manana_tarde: { entrada_lv: '06:45', salida_lv: '14:00', entrada_sab: '06:45', salida_sab: '12:30' },
  tarde_noche: { entrada_lv: '13:45', salida_lv: '21:00', entrada_sab: '12:30', salida_sab: '18:00' },
  todo_dia: { entrada_lv: '08:00', salida_lv: '20:00', entrada_sab: '08:00', salida_sab: '18:00' },
};
const ROL_TXT = { practicante: 'Practicante', coordinador: 'Coordinador', profesor: 'Profesor' };
const CARGO = { coordinador: 'Coordinador de laboratorios', practicante: 'Practicante', profesor: 'Profesor' };

// "14:00:00" -> "2:00 pm"
const ampm = (t) => {
  if (!t) return '—';
  const [h, m] = String(t).split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const rango = (a, b) => (a && b ? `${ampm(a)} - ${ampm(b)}` : 'Sin definir');

// Contraseña temporal legible (sin letras confusas como 0/O o l/1)
const generar = () => {
  const c = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const a = new Uint32Array(10);
  crypto.getRandomValues(a);
  return [...a].map((n) => c[n % c.length]).join('');
};

const IconoRol = ({ rol, grande }) => (
  <svg viewBox="0 0 24 24" width={grande ? 44 : 20} height={grande ? 44 : 20} fill="currentColor" aria-hidden="true">
    {rol === 'coordinador'
      ? <path d="M5 2h2v20H5V2zm3 1h11l-2.5 4.5L19 12H8V3z" />
      : <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z" />}
  </svg>
);

const Mini = ({ d }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

// Credenciales (solo Coordinador): datos de la oficina y cuentas de coordinador, practicantes y profesores.
export default function Credenciales() {
  const confirmar = useConfirmar();
  const { usuario: yo } = useAuth();
  const [lista, setLista] = useState([]);
  const [oficina, setOficina] = useState({});
  const [jornada, setJornada] = useState('');
  const [buscar, setBuscar] = useState('');
  const [editando, setEditando] = useState(null);       // { rol, cuenta? }
  const [editOficina, setEditOficina] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    try {
      const [u, o] = await Promise.all([api.get('/usuarios'), api.get('/usuarios/oficina')]);
      setLista(u.data);
      setOficina(o.data);
      setError('');
    } catch (e) { setError(mensajeError(e)); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const coordinadores = lista.filter((u) => u.rol === 'coordinador');
  const practicantes = useMemo(() => lista.filter((u) => u.rol === 'practicante' && (!jornada || u.jornada === jornada)), [lista, jornada]);

  const profesores = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    return lista.filter((u) => u.rol === 'profesor' && (!q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q)));
  }, [lista, buscar]);

  const eliminar = async (u) => {
    if (!(await confirmar({
      titulo: '¿Eliminar esta credencial?', mensaje: `Se eliminará la cuenta de ${u.nombre} (${u.correo}).`,
      advertencia: 'Esta persona ya no podrá iniciar sesión y la cuenta se borrará del sistema. No se puede deshacer.', textoOk: 'Sí, eliminar',
    }))) return;
    try {
      await api.delete(`/usuarios/${u.id}`);
      setAviso('Credencial eliminada.');
      cargar();
    } catch (e) { setError(mensajeError(e)); }
  };

  const tarjeta = (u) => (
    <article key={u.id} className={`cr__card${u.activo ? '' : ' cr__card--off'}`}>
      <header>
        <span className="cr__ico"><IconoRol rol={u.rol} /></span>
        <h3>{u.nombre}{!u.activo && <em>Inactiva</em>}</h3>
        <button type="button" className="cr__btn" title="Editar" onClick={() => setEditando({ rol: u.rol, cuenta: u })}><IconoLapiz /></button>
        {u.id !== yo?.id && <button type="button" className="cr__btn cr__btn--borrar" title="Eliminar" onClick={() => eliminar(u)}><IconoBasura /></button>}
      </header>
      <div className="cr__cuerpo">
        <div>
          <p><b>Cargo:</b> {CARGO[u.rol]}</p>
          <p><b>Email:</b> {u.correo}</p>
          <p><b>Número celular:</b> {u.telefono || '—'}</p>
        </div>
        {u.rol === 'profesor' ? (
          <div><p><b>Estado:</b> {u.activo ? 'Activo' : 'Inactivo'}</p></div>
        ) : (
          <div>
            <p><b>Jornada:</b> {JORNADAS[u.jornada] || 'Sin definir'}</p>
            <p><b>Lunes a Viernes:</b> {rango(u.entrada_lv, u.salida_lv)}</p>
            <p><b>Sábados:</b> {rango(u.entrada_sab, u.salida_sab)}</p>
          </div>
        )}
      </div>
    </article>
  );

  return (
    <section className="panel panel--ancho panel-solicitudes">
      <header className="ps__cabecera">
        <div>
          <h1>Credenciales</h1>
          <p>Datos de la oficina y cuentas del personal de laboratorios y de los profesores.</p>
        </div>
      </header>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {aviso && <p className="mensaje mensaje--ok">{aviso}</p>}

      <div className="ps__bloque cr__oficina">
        <div className="ps__barra">
          <h2>Datos de ubicación de la oficina de los administradores</h2>
          <button className="btn btn--claro btn--sm" onClick={() => setEditOficina(true)}>Editar</button>
        </div>
        <div className="cr__sitios">
          <span><Mini d="M3 21V8l9-5 9 5v13M9 21v-6h6v6" />{oficina.sede || '—'}</span>
          <span><Mini d="M6 21V3h12v18M3 21h18M14 12h.01" />{oficina.puerta || '—'}</span>
          <span><Mini d="M4 21V9h7v12M13 21V4h7v17M7 13h1M7 17h1M16 8h1M16 12h1M16 16h1" />{oficina.bloque || '—'}</span>
          <span><Mini d="M3 20h5v-5h5v-5h5V5h3" />{oficina.piso || '—'}</span>
        </div>
        <p className="cr__direccion"><b>Dirección de {oficina.sede ? oficina.sede.toLowerCase() : 'la sede'}:</b> {oficina.direccion || '—'}</p>
      </div>

      <div className="ps__bloque">
        <div className="ps__barra">
          <h2>Credenciales de coordinador</h2>
          <button className="btn btn--primario btn--sm" onClick={() => setEditando({ rol: 'coordinador' })}>Crear credencial</button>
        </div>
        <div className="cr__lista">
          {coordinadores.map(tarjeta)}
          {!coordinadores.length && <p className="hr__vacio">No hay coordinadores registrados.</p>}
        </div>
      </div>

      <div className="ps__bloque">
        <div className="ps__barra">
          <h2>Credenciales de practicante</h2>
          <button className="btn btn--primario btn--sm" onClick={() => setEditando({ rol: 'practicante' })}>Crear credencial</button>
        </div>
        <div className="segmentos cr__filtros" role="group">
          {[['', 'Todos'], ['manana_tarde', 'Mañana-Tarde'], ['tarde_noche', 'Tarde-Noche']].map(([v, t]) => (
            <button key={v} type="button" className={`segmento${jornada === v ? ' activo' : ''}`} onClick={() => setJornada(v)}>{t}</button>
          ))}
        </div>
        <div className="cr__lista">
          {practicantes.map(tarjeta)}
          {!practicantes.length && <p className="hr__vacio">No hay practicantes en esta jornada.</p>}
        </div>
      </div>

      <div className="ps__bloque">
        <div className="ps__barra">
          <h2>Credenciales de profesor</h2>
          <button className="btn btn--primario btn--sm" onClick={() => setEditando({ rol: 'profesor' })}>Crear credencial</button>
        </div>
        <input className="cr__buscar" type="search" placeholder="Buscar profesor por nombre o correo…" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        <div className="cr__lista">
          {profesores.map(tarjeta)}
          {!profesores.length && <p className="hr__vacio">{buscar ? 'Ningún profesor coincide con la búsqueda.' : 'Aún no hay profesores registrados. Crea la credencial para que puedan ingresar.'}</p>}
        </div>
      </div>

      {editando && (
        <CuentaModal rol={editando.rol} cuenta={editando.cuenta} esYo={editando.cuenta?.id === yo?.id} onClose={() => setEditando(null)}
          onGuardado={(m) => { setEditando(null); setAviso(m); cargar(); }} />
      )}
      {editOficina && (
        <OficinaModal oficina={oficina} onClose={() => setEditOficina(false)} onGuardado={() => { setEditOficina(false); setAviso('Datos de la oficina actualizados.'); cargar(); }} />
      )}
    </section>
  );
}

// Hora en formato 12 h con AM/PM (como en el diseño). Valor: "HH:MM" en 24 h
function HoraAmPm({ valor, onChange }) {
  const [h, m] = (valor || '00:00').split(':').map(Number);
  const pm = h >= 12;
  const h12 = h % 12 || 12;
  const poner = (nh12, nm, npm) => onChange(`${String((nh12 % 12) + (npm ? 12 : 0)).padStart(2, '0')}:${String(nm).padStart(2, '0')}`);
  return (
    <span className="cr__hora">
      <select value={h12} onChange={(e) => poner(Number(e.target.value), m, pm)}>{Array.from({ length: 12 }, (_, i) => i + 1).map((x) => <option key={x} value={x}>{x}</option>)}</select>
      :
      <select value={m} onChange={(e) => poner(h12, Number(e.target.value), pm)}>{[...new Set([...Array.from({ length: 12 }, (_, i) => i * 5), m])].sort((a, b) => a - b).map((x) => <option key={x} value={x}>{String(x).padStart(2, '0')}</option>)}</select>
      <select value={pm ? 'pm' : 'am'} onChange={(e) => poner(h12, m, e.target.value === 'pm')}><option value="am">AM</option><option value="pm">PM</option></select>
    </span>
  );
}

function CuentaModal({ rol, cuenta, esYo, onClose, onGuardado }) {
  const nueva = !cuenta;
  const esProf = rol === 'profesor';
  const opciones = rol === 'coordinador' ? ['todo_dia'] : ['manana_tarde', 'tarde_noche'];
  const inicial = cuenta?.jornada && opciones.includes(cuenta.jornada) ? cuenta.jornada : opciones[0];
  const horas = (c, k) => (c?.[k] ? String(c[k]).slice(0, 5) : HORARIO_POR_JORNADA[inicial][k]);
  const [v, setV] = useState({
    nombre: cuenta?.nombre || '', correo: cuenta?.correo || '', telefono: cuenta?.telefono || '',
    jornada: inicial, activo: cuenta ? cuenta.activo : true, password: nueva ? generar() : '',
    entrada_lv: horas(cuenta, 'entrada_lv'), salida_lv: horas(cuenta, 'salida_lv'),
    entrada_sab: horas(cuenta, 'entrada_sab'), salida_sab: horas(cuenta, 'salida_sab'),
  });
  const [ver, setVer] = useState(nueva);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const poner = (k) => (valor) => setV((x) => ({ ...x, [k]: valor }));

  const elegirJornada = (e) => setV({ ...v, jornada: e.target.value, ...HORARIO_POR_JORNADA[e.target.value] });

  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const cuerpo = {
      nombre: v.nombre.trim(), correo: v.correo.trim(), telefono: v.telefono.trim() || null, rol,
      ...(esProf ? {} : { jornada: v.jornada, entrada_lv: v.entrada_lv, salida_lv: v.salida_lv, entrada_sab: v.entrada_sab, salida_sab: v.salida_sab }),
    };
    if (!nueva) cuerpo.activo = v.activo;
    if (v.password) cuerpo.password = v.password;
    try {
      if (nueva) await api.post('/usuarios', cuerpo); else await api.put(`/usuarios/${cuenta.id}`, cuerpo);
      onGuardado(nueva ? `Credencial creada. Entrega la contraseña temporal a ${cuerpo.nombre}.` : 'Credencial actualizada.');
    } catch (err) { setError(mensajeError(err)); setGuardando(false); }
  };

  return (
    <Modal titulo={nueva ? 'Crear credenciales' : 'Editar credenciales'} onClose={onClose} ancho={560}>
      <form className="modal__cuerpo" onSubmit={enviar}>
        <div className="cr__rol"><span><IconoRol rol={rol} grande /></span><b>{ROL_TXT[rol]}</b></div>
        <div className="rejilla-campos">
          {!esProf && <label className="campo"><span>Jornada</span>
            <select value={v.jornada} onChange={elegirJornada} disabled={opciones.length === 1}>{opciones.map((o) => <option key={o} value={o}>{JORNADAS[o]}</option>)}</select></label>}
          <label className="campo"><span>Email *</span><input type="email" value={v.correo} onChange={cambiar('correo')} required maxLength={150} /></label>
          <label className="campo"><span>Nombre *</span><input value={v.nombre} onChange={cambiar('nombre')} required maxLength={120} autoFocus /></label>
          <label className="campo"><span>Celular</span><input value={v.telefono} onChange={cambiar('telefono')} maxLength={20} /></label>
        </div>

        {!esProf && <div className="cr__horarios">
          <div>
            <h4>Lunes a Viernes</h4>
            <div className="campo"><span>Hora de entrada</span><HoraAmPm valor={v.entrada_lv} onChange={poner('entrada_lv')} /></div>
            <div className="campo"><span>Hora de salida</span><HoraAmPm valor={v.salida_lv} onChange={poner('salida_lv')} /></div>
          </div>
          <div>
            <h4>Sábado</h4>
            <div className="campo"><span>Hora de entrada</span><HoraAmPm valor={v.entrada_sab} onChange={poner('entrada_sab')} /></div>
            <div className="campo"><span>Hora de salida</span><HoraAmPm valor={v.salida_sab} onChange={poner('salida_sab')} /></div>
          </div>
        </div>}

        <label className="campo"><span>{nueva ? 'Contraseña temporal *' : 'Nueva contraseña (vacía = no cambia)'}</span>
          <div className="cr__clave">
            <input type={ver ? 'text' : 'password'} value={v.password} onChange={cambiar('password')} minLength={8} required={nueva} autoComplete="new-password" />
            <button type="button" className="btn btn--claro btn--sm" onClick={() => setVer(!ver)}>{ver ? 'Ocultar' : 'Ver'}</button>
            <button type="button" className="btn btn--claro btn--sm" onClick={() => { setV({ ...v, password: generar() }); setVer(true); }}>Generar</button>
          </div>
        </label>
        {!nueva && !esYo && (
          <label className="hr__check"><input type="checkbox" checked={v.activo} onChange={(e) => setV({ ...v, activo: e.target.checked })} /><span>Cuenta activa (si la desmarcas, no podrá iniciar sesión)</span></label>
        )}
        {error && <p className="mensaje mensaje--error">{error}</p>}
        <div className="modal__pie">
          <button type="button" className="btn btn--claro" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn--primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}

function OficinaModal({ oficina, onClose, onGuardado }) {
  const [v, setV] = useState({ sede: oficina.sede || '', puerta: oficina.puerta || '', bloque: oficina.bloque || '', piso: oficina.piso || '', direccion: oficina.direccion || '' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try { await api.put('/usuarios/oficina', v); onGuardado(); } catch (err) { setError(mensajeError(err)); setGuardando(false); }
  };
  return (
    <Modal titulo="Editar ubicación de la oficina" onClose={onClose} ancho={520}>
      <form className="modal__cuerpo" onSubmit={enviar}>
        <div className="rejilla-campos">
          <label className="campo"><span>Sede</span><input value={v.sede} onChange={cambiar('sede')} maxLength={60} autoFocus /></label>
          <label className="campo"><span>Puerta</span><input value={v.puerta} onChange={cambiar('puerta')} maxLength={80} /></label>
          <label className="campo"><span>Bloque</span><input value={v.bloque} onChange={cambiar('bloque')} maxLength={80} /></label>
          <label className="campo"><span>Piso</span><input value={v.piso} onChange={cambiar('piso')} maxLength={40} /></label>
        </div>
        <label className="campo"><span>Dirección</span><input value={v.direccion} onChange={cambiar('direccion')} maxLength={200} /></label>
        {error && <p className="mensaje mensaje--error">{error}</p>}
        <div className="modal__pie">
          <button type="button" className="btn btn--claro" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn--primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}
