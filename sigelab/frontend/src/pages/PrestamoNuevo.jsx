import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { IconoLaboratorio, IconoPortatil } from '../components/Iconos';
import { CAPACIDADES } from '../utils/prestamos';

const pad = (n) => String(n).padStart(2, '0');
const hoyLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MAX_DURACION = 8;
const etiquetaHora = (h) => { const n = Number(h.slice(0, 2)); return `${n % 12 || 12}:00 ${n < 12 ? 'a. m.' : 'p. m.'}`; };

// Se puede pedir un laboratorio completo (cualquiera de las salas) o portátiles (los únicos equipos que se prestan).
// Las horas disponibles salen del horario (clases) del laboratorio.
export default function PrestamoNuevo() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const esCoord = usuario?.rol === 'coordinador';
  const volver = esCoord ? '/panel?seccion=prestamos' : '/prestamos';
  const [todos, setTodos] = useState([]);
  const [profId, setProfId] = useState('');          // coordinador: '' = a su nombre
  const [tipo, setTipo] = useState('laboratorio');   // 'laboratorio' | 'equipo'
  const [f, setF] = useState({
    laboratorio_id: '', capacidad: CAPACIDADES[0], lugar: '', fecha: hoyLocal(), hora: '', duracion_horas: 1,
    codigo_asignatura: '', contacto_nombre: usuario?.nombre || '', contacto_telefono: usuario?.telefono || '', contacto_correo: usuario?.correo || '',
  });
  const [disp, setDisp] = useState(null);       // respuesta de /prestamos/disponibilidad
  const [cargandoHoras, setCargandoHoras] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);

  useEffect(() => {
    api.get('/laboratorios').then(({ data }) => {
      setTodos(data);
      setF((p) => ({ ...p, laboratorio_id: String(data[0]?.id || '') }));
    }).catch((e) => setError(mensajeError(e)));
  }, []);

  // El coordinador registra el préstamo a su nombre o a nombre de una persona externa a la universidad
  const elegirProfesor = (e) => {
    const id = e.target.value;
    setProfId(id);
    if (id === 'otro') {   // persona externa a la universidad: el coordinador escribe sus datos
      setF((x) => ({ ...x, contacto_nombre: '', contacto_correo: '', contacto_telefono: '' }));
      return;
    }
    const p = usuario;
    setF((x) => ({ ...x, contacto_nombre: p.nombre, contacto_correo: p.correo || '', contacto_telefono: p.telefono || '' }));
  };

  // Para laboratorio completo sirven las 5 salas; para equipos, solo la que tiene portátiles
  const labs = useMemo(() => (tipo === 'equipo' ? todos.filter((l) => l.tipo_equipos === 'portatiles') : todos), [todos, tipo]);
  useEffect(() => {
    if (labs.length && !labs.some((l) => String(l.id) === f.laboratorio_id)) setF((p) => ({ ...p, laboratorio_id: String(labs[0].id) }));
  }, [labs, f.laboratorio_id]);

  // Cada vez que cambia el laboratorio o el día se piden las horas libres
  useEffect(() => {
    if (!f.laboratorio_id || !f.fecha) return undefined;
    let vigente = true;
    setCargandoHoras(true);
    setF((p) => ({ ...p, hora: '', duracion_horas: 1 }));
    api.get('/prestamos/disponibilidad', { params: { laboratorio_id: f.laboratorio_id, fecha: f.fecha, tipo } })
      .then(({ data }) => { if (vigente) { setDisp(data); setError(''); } })
      .catch((e) => { if (vigente) setError(mensajeError(e)); })
      .finally(() => { if (vigente) setCargandoHoras(false); });
    return () => { vigente = false; };
  }, [f.laboratorio_id, f.fecha, tipo]);

  // Cuántas horas seguidas hay libres desde la hora elegida
  const maxHoras = useMemo(() => {
    if (!disp?.horas || !f.hora) return 0;
    const i = disp.horas.findIndex((h) => h.hora === f.hora);
    let n = 0;
    while (i + n < disp.horas.length && disp.horas[i + n].disponible && n < MAX_DURACION) n += 1;
    return n;
  }, [disp, f.hora]);

  const poner = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const libres = disp?.horas?.filter((h) => h.disponible).length || 0;

  const enviar = async (e) => {
    e.preventDefault();
    if (!f.hora) { setError('Elige la hora de inicio.'); return; }
    setError('');
    setEnviando(true);
    try {
      await api.post('/prestamos', {
        laboratorio_id: Number(f.laboratorio_id),
        ...(esCoord && profId && profId !== 'otro' ? { profesor_id: Number(profId) } : {}),
        ...(tipo === 'equipo' ? { tipo_equipo: `Portátil de capacidad ${f.capacidad.toLowerCase()}`, lugar: f.lugar } : {}),
        fecha_inicio: new Date(`${f.fecha}T${f.hora}:00`).toISOString(),
        duracion_horas: Number(f.duracion_horas),
        codigo_asignatura: f.codigo_asignatura,
        contacto_nombre: f.contacto_nombre,
        contacto_telefono: f.contacto_telefono,
        contacto_correo: f.contacto_correo,
      });
      setListo(true);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  if (listo) {
    return (
      <section className="panel panel--centro">
        <h1 className="panel__titulo">{esCoord ? '¡Préstamo registrado!' : '¡Solicitud enviada!'}</h1>
        <p className="mensaje mensaje--ok">{esCoord ? 'Ya aparece en el Panel de solicitudes y reportes.' : 'El coordinador y los practicantes ya fueron avisados. Puedes ver cómo va en «Préstamos».'}</p>
        <div className="barra barra--pie">
          <button className="btn btn--primario" onClick={() => navegar(volver)}>{esCoord ? 'Ir al panel' : 'Ver mis préstamos'}</button>
        </div>
      </section>
    );
  }

  return (
    <section className="panel panel--ancho">
      <h1 className="panel__titulo">{esCoord ? 'Nuevo préstamo' : 'Solicitar préstamo'}</h1>

      <div className="opciones-tipo" role="group" aria-label="Qué quieres pedir">
        <button type="button" className={`opcion-tipo${tipo === 'laboratorio' ? ' activa' : ''}`} onClick={() => setTipo('laboratorio')}>
          <b>Laboratorio completo</b>
          <span>Reserva toda una sala para tu clase.</span>
        </button>
        <button type="button" className={`opcion-tipo${tipo === 'equipo' ? ' activa' : ''}`} onClick={() => setTipo('equipo')}>
          <b>Equipos portátiles</b>
          <span>Los portátiles son los únicos equipos que se prestan.</span>
        </button>
      </div>

      {tipo === 'equipo' && labs.length === 0 && !error && <p className="vacio">Todavía no hay un laboratorio con portátiles para prestar.</p>}

      {labs.length > 0 && (
        <form className="formulario form-prestamo" onSubmit={enviar}>
          <div className="aviso-portatil" key={tipo}>
            <span className="aviso-portatil__icono">{tipo === 'laboratorio' ? <IconoLaboratorio /> : <IconoPortatil />}</span>
            {tipo === 'laboratorio'
              ? <span><b>Laboratorio completo.</b> Las horas disponibles dependen del horario del laboratorio y de si otro profesor ya lo tiene prestado.</span>
              : <span><b>Equipos portátiles.</b> Las horas disponibles dependen del horario del laboratorio de donde salen los portátiles.</span>}
          </div>

          <div className="rejilla-campos">
            {esCoord && (
              <label className="campo">
                <span>A nombre de</span>
                <select value={profId} onChange={elegirProfesor}>
                  <option value="">Mí ({usuario.nombre})</option>
                  <option value="otro">Otra persona (externa a la universidad)</option>
                </select>
              </label>
            )}
            <label className="campo">
              <span>{tipo === 'equipo' ? 'Laboratorio de donde salen' : 'Laboratorio que necesitas'}</span>
              <select value={f.laboratorio_id} onChange={poner('laboratorio_id')} required>
                {labs.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
              </select>
            </label>
            {tipo === 'equipo' && (
              <>
                <label className="campo">
                  <span>Capacidad del portátil</span>
                  <select value={f.capacidad} onChange={poner('capacidad')}>{CAPACIDADES.map((c) => <option key={c}>{c}</option>)}</select>
                </label>
                <label className="campo">
                  <span>Lugar donde se usarán</span>
                  <input value={f.lugar} onChange={poner('lugar')} placeholder="Ej. Salón 301, Sede 3" required />
                </label>
              </>
            )}
            <label className="campo">
              <span>Día</span>
              <input type="date" value={f.fecha} min={hoyLocal()} onChange={poner('fecha')} required />
            </label>
          </div>

          <div className="horas">
            <p className="horas__titulo">Hora de inicio</p>
            {cargandoHoras && <p className="ayuda">Buscando horas libres…</p>}
            {!cargandoHoras && disp?.cerrado && <p className="mensaje mensaje--error">{disp.motivo}</p>}
            {!cargandoHoras && disp && !disp.cerrado && libres === 0 && <p className="mensaje mensaje--error">No quedan horas libres ese día. Prueba con otro día.</p>}
            {!cargandoHoras && disp && !disp.cerrado && (
              <div className="horas__rejilla" role="radiogroup" aria-label="Hora de inicio">
                {disp.horas.map((h) => (
                  <button key={h.hora} type="button" role="radio" aria-checked={f.hora === h.hora}
                    className={`hora${f.hora === h.hora ? ' activa' : ''}`} disabled={!h.disponible} title={h.motivo || 'Disponible'}
                    onClick={() => setF((p) => ({ ...p, hora: h.hora, duracion_horas: 1 }))}>
                    {etiquetaHora(h.hora)}
                  </button>
                ))}
              </div>
            )}
            {disp && !disp.cerrado && <p className="ayuda">Las horas en gris tienen clase, ya están prestadas o ya pasaron.</p>}
          </div>

          <div className="rejilla-campos">
            <label className="campo">
              <span>Duración</span>
              <select value={f.duracion_horas} onChange={poner('duracion_horas')} disabled={!f.hora}>
                {Array.from({ length: Math.max(1, maxHoras) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? 'hora' : 'horas'}</option>)}
              </select>
            </label>
            <label className="campo">
              <span>Código de la asignatura</span>
              <input value={f.codigo_asignatura} onChange={poner('codigo_asignatura')} placeholder="Ej. SIS-204" maxLength={30} />
            </label>
          </div>

          <h3 className="form-prestamo__sub">{profId === 'otro' ? 'Datos de la persona externa que lo solicita' : 'Datos de contacto'}</h3>
          <div className="rejilla-campos rejilla-campos--3">
            <label className="campo"><span>Nombre</span><input value={f.contacto_nombre} onChange={poner('contacto_nombre')} required /></label>
            <label className="campo"><span>Celular</span><input value={f.contacto_telefono} onChange={poner('contacto_telefono')} inputMode="tel" maxLength={20} required /></label>
            <label className="campo"><span>{profId === 'otro' ? 'Correo' : 'Correo institucional'}</span><input type="email" value={f.contacto_correo} onChange={poner('contacto_correo')} required /></label>
          </div>

          {error && <p className="mensaje mensaje--error">{error}</p>}
          <div className="barra barra--pie">
            <Link to={volver} className="btn btn--claro">Cancelar</Link>
            <button className="btn btn--primario" disabled={enviando || !f.hora}>{enviando ? 'Guardando…' : esCoord ? 'Registrar préstamo' : 'Enviar solicitud'}</button>
          </div>
        </form>
      )}
    </section>
  );
}
