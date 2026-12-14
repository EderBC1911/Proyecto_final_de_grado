import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api, { mensajeError } from '../api/client';
import Modal from '../components/Modal';
import { useConfirmar } from '../context/ConfirmContext';
import { exportarPdfHorario } from '../utils/horarioPdf';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const COLORES = ['verde', 'azul', 'ambar', 'rosa', 'violeta', 'cian'];

// Franjas del horario de la universidad (igual que en el PDF)
const FRANJAS_BASE = [
  ...Array.from({ length: 12 }, (_, i) => [i + 6, 0, i + 6, 59]),            // 06:00-06:59 ... 17:00-17:59
  [18, 0, 18, 44], [18, 45, 19, 29], [19, 30, 20, 14], [20, 15, 20, 59],
].map(([h1, m1, h2, m2]) => ({ ini: min(h1, m1), fin: min(h2, m2) + 1 }));
const FRANJA_NOCHE = { ini: 21 * 60, fin: 21 * 60 + 45 };                    // 21:00-21:44 (solo si hay clases)

function min(h, m) { return h * 60 + m; }
const aMin = (t) => { const [h, m] = String(t).slice(0, 5).split(':').map(Number); return h * 60 + m; };
const aTxt = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const colorDe = (txt) => COLORES[[...txt].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORES.length];

// Horarios de los laboratorios (practicante / coordinador): misma estructura que el PDF de la universidad.
// Con estos horarios el sistema calcula las horas libres para los préstamos.
export default function Horario() {
  const confirmar = useConfirmar();
  const [labs, setLabs] = useState([]);
  const [labId, setLabId] = useState(null);
  const [todos, setTodos] = useState([]);                 // clases de todos los laboratorios
  const [editando, setEditando] = useState(null);
  const [vista, setVista] = useState('semana');            // 'semana' | 'dia'
  const [dia, setDia] = useState(() => { const d = new Date().getDay(); return d === 0 ? 1 : d; });   // hoy (domingo -> lunes)
  const [importando, setImportando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    api.get('/laboratorios').then(({ data }) => { setLabs(data); if (data[0]) setLabId(data[0].id); })
      .catch((e) => setError(mensajeError(e)));
  }, []);

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get('/horarios');
      setTodos(data);
      setError('');
    } catch (e) { setError(mensajeError(e)); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const lab = labs.find((l) => l.id === labId);
  const horarios = useMemo(() => todos.filter((h) => h.laboratorio_id === labId), [todos, labId]);
  // Orden de las columnas en la vista por día (como en el horario de la universidad)
  const labsOrdenados = useMemo(() => {
    const clave = (n) => { const t = n.toLowerCase(); return t.includes('software a') ? 0 : t.includes('software b') ? 1 : t.includes('telem') ? 2 : t.includes('dise') ? 3 : t.includes('arquitectura') ? 4 : 5; };
    return [...labs].sort((a, b) => clave(a.nombre) - clave(b.nombre) || a.nombre.localeCompare(b.nombre));
  }, [labs]);
  const porDia = vista === 'dia';
  const franjas = useMemo(
    () => ((porDia ? todos : horarios).some((h) => aMin(h.hora_fin) > 21 * 60) ? [...FRANJAS_BASE, FRANJA_NOCHE] : FRANJAS_BASE),
    [horarios, todos, porDia],
  );

  // Cada clase ocupa las filas (franjas) con las que se cruza
  const bloques = useMemo(() => (porDia ? todos.filter((h) => h.dia_semana === dia) : horarios).map((h) => {
    const a = aMin(h.hora_inicio); const b = aMin(h.hora_fin);
    const idx = franjas.map((f, i) => (a < f.fin && b > f.ini ? i : -1)).filter((i) => i >= 0);
    return idx.length ? { h, desde: idx[0], hasta: idx[idx.length - 1] } : null;
  }).filter(Boolean), [horarios, todos, franjas, porDia, dia]);

  const total = horarios.length;
  // Columnas que se dibujan: por semana, los días del laboratorio elegido; por día, los 5 laboratorios
  const columnas = porDia ? labsOrdenados.map((l) => ({ clave: l.id, titulo: l.nombre, dia, lab: l.id })) : [1, 2, 3, 4, 5, 6].map((n) => ({ clave: n, titulo: DIAS[n - 1], dia: n, lab: labId }));
  const clasesDelDia = todos.filter((h) => h.dia_semana === dia).length;

  const eliminar = async (h) => {
    if (!(await confirmar({
      titulo: '¿Eliminar esta clase?', mensaje: `Se eliminará «${h.asignatura}» del ${DIAS[h.dia_semana - 1].toLowerCase()}.`,
      advertencia: 'Esas horas volverán a quedar libres para pedir préstamos. No se puede deshacer.', textoOk: 'Sí, eliminar',
    }))) return;
    try {
      await api.delete(`/horarios/${h.id}`);
      setEditando(null);
      setAviso('Clase eliminada.');
      cargar();
    } catch (e) { setError(mensajeError(e)); }
  };

  // Exporta a PDF exactamente lo que se está viendo (mismo laboratorio/día y misma forma), previa advertencia
  const exportar = async () => {
    const descripcion = porDia
      ? `la vista «Por día» del ${DIAS[dia - 1].toLowerCase()}, con los ${columnas.length} laboratorios en columnas`
      : `la vista «Semana» del laboratorio ${lab?.nombre} (de lunes a sábado)`;
    const ok = await confirmar({
      tono: 'aviso', titulo: 'Exportar horario a PDF',
      mensaje: `Se exportará ${descripcion}.`,
      advertencia: 'El PDF saldrá exactamente con lo que estás viendo ahora: el mismo laboratorio o día y la misma forma de presentarlo. Si necesitas otro, cancela y cámbialo primero.',
      textoOk: 'Exportar PDF', textoCancelar: 'Cancelar',
    });
    if (!ok) return;
    try {
      await exportarPdfHorario({
        titulo: porDia ? `Laboratorios del ${DIAS[dia - 1]}` : `Horario - ${lab?.nombre}`,
        subtitulo: porDia ? 'Vista por dia: un laboratorio por columna' : 'Vista semanal: de lunes a sabado',
        columnas: columnas.map((c) => c.titulo),
        franjas: franjas.map((f) => ({ etiqueta: `${aTxt(f.ini)} - ${aTxt(f.fin - 1)}` })),
        bloques: bloques.map(({ h, desde, hasta }) => ({
          col: columnas.findIndex((c) => (porDia ? c.lab === h.laboratorio_id : c.dia === h.dia_semana)),
          desde, hasta, color: colorDe(h.codigo || h.asignatura),
          lineas: [`${h.codigo ? `(${h.codigo}) ` : ''}${h.asignatura}`, h.docente, h.grupo ? `Grupo ${h.grupo}` : '', `${String(h.hora_inicio).slice(0, 5)} - ${String(h.hora_fin).slice(0, 5)}`].filter(Boolean),
        })),
        archivo: porDia ? `horario-${DIAS[dia - 1].toLowerCase()}.pdf` : `horario-${(lab?.nombre || 'laboratorio').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`,
      });
      setAviso('PDF exportado.');
    } catch (e) { setError(`No se pudo generar el PDF: ${e.message || e}`); }
  };

  const nueva = (d, i, lid = labId) => setEditando({
    laboratorio_id: lid, dia_semana: d,
    hora_inicio: aTxt(franjas[i].ini), hora_fin: aTxt(franjas[i].fin),
    codigo: '', asignatura: '', docente: '', grupo: '',
  });

  return (
    <section className="panel panel--ancho panel-solicitudes horario">
      <header className="ps__cabecera">
        <div>
          <h1>Horarios de laboratorios</h1>
          <p>Las horas ocupadas aquí no se pueden pedir prestadas.</p>
        </div>
        <div className="hr__acciones">
          <button className="btn btn--claro btn--sm" onClick={() => setImportando(true)}>Importar PDF</button>
          <button className="btn btn--claro btn--sm" onClick={exportar} disabled={!bloques.length} title={bloques.length ? 'Descargar lo que ves en un PDF' : 'No hay clases para exportar'}>Exportar PDF</button>
          <button className="btn btn--primario btn--sm" onClick={() => nueva(porDia ? dia : 1, 0)} disabled={!labId}>+ Agregar clase</button>
        </div>
      </header>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {aviso && <p className="mensaje mensaje--ok">{aviso}</p>}

      <div className="ps__bloque">
        <div className="ps__barra">
          {porDia ? <h2 className="hr__dia-titulo">Laboratorios del <b>{DIAS[dia - 1]}</b></h2> : (
            <div className="segmentos" role="group">
              {labs.map((l) => (
                <button key={l.id} type="button" className={`segmento${l.id === labId ? ' activo' : ''}`} onClick={() => { setLabId(l.id); setAviso(''); }}>{l.nombre}</button>
              ))}
            </div>
          )}
          <span className="hr__total">{porDia ? `${clasesDelDia} ${clasesDelDia === 1 ? 'clase' : 'clases'} este día` : `${total} ${total === 1 ? 'clase' : 'clases'} por semana`}</span>
        </div>

        <div className="hr__vista">
          <div className="segmentos" role="group" aria-label="Tipo de vista">
            <button type="button" className={`segmento${vista === 'semana' ? ' activo' : ''}`} onClick={() => setVista('semana')}>Semana</button>
            <button type="button" className={`segmento${vista === 'dia' ? ' activo' : ''}`} onClick={() => setVista('dia')}>Por día</button>
          </div>
          {vista === 'dia' && (
            <div className="segmentos" role="group" aria-label="Día">
              {DIAS.map((d, i) => (
                <button key={d} type="button" className={`segmento${dia === i + 1 ? ' activo' : ''}`} onClick={() => setDia(i + 1)}>
                  {d}<i>{todos.filter((h) => h.dia_semana === i + 1).length}</i>
                </button>
              ))}
            </div>
          )}
        </div>

        <h2 className="hr__titulo-imprimir">{porDia ? `Laboratorios del ${DIAS[dia - 1]}` : `Horario — ${lab?.nombre}`}</h2>

        {porDia && clasesDelDia === 0 && <p className="hr__vacio">No hay clases el {DIAS[dia - 1].toLowerCase()}: todos los laboratorios están libres todo el día.</p>}
        {!porDia && !total && <p className="hr__vacio">Este laboratorio aún no tiene horario: mientras tanto todas las horas aparecen libres para préstamos. Usa “Importar PDF” con el horario que da la universidad.</p>}

        <div className="hr__scroll">
          <div className={`hr__tabla${porDia ? ' hr__tabla--dia' : ''}`} style={{ gridTemplateColumns: `92px repeat(${columnas.length}, minmax(${porDia ? 150 : 140}px, 1fr))`, gridTemplateRows: `auto repeat(${franjas.length}, minmax(46px, auto))` }}>
            <div className="hr__cab hr__cab--horas" style={{ gridRow: 1, gridColumn: 1 }}>Horas</div>
            {columnas.map((c, i) => <div key={c.clave} className="hr__cab" style={{ gridRow: 1, gridColumn: i + 2 }}>{c.titulo}</div>)}

            {franjas.map((f, i) => (
              <div key={f.ini} className="hr__hora" style={{ gridRow: i + 2, gridColumn: 1 }}>
                {aTxt(f.ini)} –<br />{aTxt(f.fin - 1)}
              </div>
            ))}
            {franjas.map((f, i) => columnas.map((c, j) => (
              <button key={`${i}-${c.clave}`} type="button" className="hr__celda" style={{ gridRow: i + 2, gridColumn: j + 2 }}
                onClick={() => nueva(c.dia, i, c.lab)} aria-label={`Agregar clase ${c.titulo} ${aTxt(f.ini)}`} />
            )))}

            {bloques.map(({ h, desde, hasta }) => (
              <button key={h.id} type="button" className={`hr__clase hr__clase--${colorDe(h.codigo || h.asignatura)}`}
                style={{ gridRow: `${desde + 2} / ${hasta + 3}`, gridColumn: columnas.findIndex((c) => (porDia ? c.lab === h.laboratorio_id : c.dia === h.dia_semana)) + 2 }} onClick={() => setEditando(h)}>
                <strong>{h.codigo ? `(${h.codigo}) ` : ''}{h.asignatura}</strong>
                {h.docente && <em>{h.docente}</em>}
                {h.grupo && <em>Grupo {h.grupo}</em>}
                <span>{String(h.hora_inicio).slice(0, 5)} – {String(h.hora_fin).slice(0, 5)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {editando && (
        <ClaseModal clase={editando} franjas={franjas} onClose={() => setEditando(null)} onEliminar={eliminar}
          onGuardado={(msg) => { setEditando(null); setAviso(msg); cargar(); }} />
      )}
      {importando && (
        <ImportarPdfModal labs={labs} labInicial={labId} onClose={() => setImportando(false)}
          onListo={(msg, id) => { setImportando(false); setAviso(msg); setLabId(id); cargar(); }} />
      )}
    </section>
  );
}

function ClaseModal({ clase, franjas, onClose, onGuardado, onEliminar }) {
  const ini = String(clase.hora_inicio).slice(0, 5);
  const fin = String(clase.hora_fin).slice(0, 5);
  const [v, setV] = useState({ ...clase, hora_inicio: ini, hora_fin: fin, codigo: clase.codigo || '', docente: clase.docente || '', grupo: clase.grupo || '' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (k) => (e) => setV({ ...v, [k]: e.target.value });

  // Inicios y fines siguen las franjas; si la clase trae otra hora (ej. de un Excel), también aparece
  const inicios = [...new Set([...franjas.map((f) => aTxt(f.ini)), ini])].sort();
  const fines = [...new Set([...franjas.map((f) => aTxt(f.fin)), fin])].sort();

  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const cuerpo = { laboratorio_id: v.laboratorio_id, dia_semana: Number(v.dia_semana), hora_inicio: v.hora_inicio, hora_fin: v.hora_fin, codigo: v.codigo, asignatura: v.asignatura, docente: v.docente, grupo: v.grupo };
    try {
      if (clase.id) await api.put(`/horarios/${clase.id}`, cuerpo); else await api.post('/horarios', cuerpo);
      onGuardado(clase.id ? 'Clase actualizada.' : 'Clase agregada.');
    } catch (err) { setError(mensajeError(err)); setGuardando(false); }
  };

  return (
    <Modal titulo={clase.id ? 'Editar clase' : 'Agregar clase'} onClose={onClose} ancho={540}>
      <form className="modal__cuerpo" onSubmit={enviar}>
        <div className="rejilla-campos">
          <label className="campo"><span>Código</span><input value={v.codigo} onChange={cambiar('codigo')} maxLength={20} placeholder="5913" /></label>
          <label className="campo"><span>Grupo</span><input value={v.grupo} onChange={cambiar('grupo')} maxLength={30} /></label>
        </div>
        <label className="campo"><span>Asignatura *</span>
          <input value={v.asignatura} onChange={cambiar('asignatura')} required maxLength={120} autoFocus /></label>
        <label className="campo"><span>Docente</span><input value={v.docente} onChange={cambiar('docente')} maxLength={120} /></label>
        <div className="rejilla-campos rejilla-campos--3">
          <label className="campo"><span>Día *</span>
            <select value={v.dia_semana} onChange={cambiar('dia_semana')}>{DIAS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select></label>
          <label className="campo"><span>Desde *</span>
            <select value={v.hora_inicio} onChange={cambiar('hora_inicio')}>{inicios.map((h) => <option key={h}>{h}</option>)}</select></label>
          <label className="campo"><span>Hasta *</span>
            <select value={v.hora_fin} onChange={cambiar('hora_fin')}>{fines.map((h) => <option key={h}>{h}</option>)}</select></label>
        </div>
        {error && <p className="mensaje mensaje--error">{error}</p>}
        <div className="modal__pie">
          {clase.id && <button type="button" className="btn btn--claro hr__borrar" onClick={() => onEliminar(clase)}>Eliminar</button>}
          <button type="button" className="btn btn--claro" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn--primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}

// Paso 1: elegir el PDF y el laboratorio. Paso 2: revisar lo que se leyó y confirmar.
function ImportarPdfModal({ labs, labInicial, onClose, onListo }) {
  const ref = useRef(null);
  const [archivo, setArchivo] = useState(null);
  const [labId, setLabId] = useState(labInicial);
  const [lectura, setLectura] = useState(null);       // { salon, clases }
  const [reemplazar, setReemplazar] = useState(true);
  const [error, setError] = useState('');
  const [detalles, setDetalles] = useState([]);
  const [ocupado, setOcupado] = useState(false);

  const leer = async () => {
    if (!archivo) return setError('Elige el PDF del horario');
    setOcupado(true); setError(''); setDetalles([]);
    const fd = new FormData();
    fd.append('archivo', archivo);
    try {
      const { data } = await api.post('/horarios/pdf/leer', fd);
      setLectura(data);
      const sin = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const salon = sin(data.salon || '');
      const coincide = labs.find((l) => salon.includes(sin(l.nombre)));   // ej. "...telematica..." -> Telemática
      if (coincide) setLabId(coincide.id);
    } catch (e) { setError(mensajeError(e)); }
    setOcupado(false);
  };

  const guardar = async () => {
    setOcupado(true); setError(''); setDetalles([]);
    try {
      const { data } = await api.post('/horarios/lote', { laboratorio_id: labId, reemplazar, clases: lectura.clases });
      onListo(`Se guardaron ${data.guardadas} clases en ${labs.find((l) => l.id === labId)?.nombre}.`, labId);
    } catch (e) {
      setError(mensajeError(e));
      setDetalles(e.response?.data?.detalles || []);
      setOcupado(false);
    }
  };

  const porDia = lectura ? DIAS.map((d, i) => [d, lectura.clases.filter((c) => c.dia_semana === i + 1)]).filter(([, l]) => l.length) : [];

  return (
    <Modal titulo="Importar horario desde PDF" onClose={onClose} ancho={640}>
      <div className="modal__cuerpo">
        {!lectura ? (
          <>
            <p className="formulario__aviso">Sube el PDF del horario del salón tal como lo entrega la universidad (una página por laboratorio). Antes de guardar vas a ver lo que se leyó.</p>
            <input ref={ref} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => setArchivo(e.target.files[0] || null)} />
            <button type="button" className="btn btn--claro hr__archivo" onClick={() => ref.current.click()}>{archivo ? archivo.name : 'Elegir PDF'}</button>
          </>
        ) : (
          <>
            <p className="hr__salon">Salón en el PDF: <b>{lectura.salon || 'no aparece'}</b></p>
            <label className="campo"><span>Guardar en el laboratorio</span>
              <select value={labId} onChange={(e) => setLabId(Number(e.target.value))}>{labs.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}</select></label>
            <div className="hr__previa">
              {porDia.map(([dia, lista]) => (
                <div key={dia}>
                  <h4>{dia}</h4>
                  {lista.map((c, i) => (
                    <p key={i}><b>{c.hora_inicio.slice(0, 5)}–{c.hora_fin.slice(0, 5)}</b> ({c.codigo}) {c.asignatura}{c.docente ? ` · ${c.docente}` : ''}</p>
                  ))}
                </div>
              ))}
            </div>
            <label className="hr__check">
              <input type="checkbox" checked={reemplazar} onChange={(e) => setReemplazar(e.target.checked)} />
              <span>Reemplazar el horario actual de este laboratorio (recomendado al cargar un horario nuevo)</span>
            </label>
          </>
        )}
        {error && <p className="mensaje mensaje--error">{error}</p>}
        {detalles.length > 0 && <ul className="hr__errores">{detalles.slice(0, 30).map((d) => <li key={d}>{d}</li>)}</ul>}
        <div className="modal__pie">
          {lectura && <button type="button" className="btn btn--claro hr__borrar" onClick={() => { setLectura(null); setError(''); }}>Cambiar PDF</button>}
          <button type="button" className="btn btn--claro" onClick={onClose}>Cancelar</button>
          {!lectura
            ? <button type="button" className="btn btn--primario" disabled={ocupado} onClick={leer}>{ocupado ? 'Leyendo…' : 'Leer PDF'}</button>
            : <button type="button" className="btn btn--primario" disabled={ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : `Guardar ${lectura.clases.length} clases`}</button>}
        </div>
      </div>
    </Modal>
  );
}
