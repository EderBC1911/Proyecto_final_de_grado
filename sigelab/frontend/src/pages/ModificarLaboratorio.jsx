import { useCallback, useEffect, useState } from 'react';
import api, { mensajeError } from '../api/client';
import ConfigurarLaboratorio from '../components/ConfigurarLaboratorio';
import DetalleModal from '../components/DetalleModal';
import EquipoFormModal from '../components/EquipoFormModal';
import FormularioModal from '../components/FormularioModal';
import { IconoBasura, IconoLapiz, IconoOjo } from '../components/Iconos';
import MapaLab from '../components/MapaLab';
import { ETIQUETA_ELEMENTO, MAX_POR_MESA, aplicarMovimiento, diferencias, nombreMesa } from '../utils/mapa';
import { useConfirmar } from '../context/ConfirmContext';

const CAMPOS_PC = [
  { clave: 'codigo_unisb', etiqueta: 'Código Unisimón', ayuda: 'Si lo dejas vacío se genera solo' },
  { clave: 'marca', etiqueta: 'Marca' },
  { clave: 'sistema_operativo', etiqueta: 'Sistema operativo' },
  { clave: 'procesador', etiqueta: 'Procesador' },
  { clave: 'ram', etiqueta: 'Memoria RAM' },
  { clave: 'grafica', etiqueta: 'Tarjeta gráfica' },
  { clave: 'disco', etiqueta: 'Disco' },
  { clave: 'mac_address', etiqueta: 'Dirección MAC', ayuda: 'AA:BB:CC:DD:EE:FF' },
  { clave: 'fecha_instalacion', etiqueta: 'Fecha de instalación', tipo: 'date' },
];

const CAMPOS_ELEMENTO = [
  { clave: 'nombre', etiqueta: 'Nombre', ayuda: 'Si lo dejas vacío se genera solo' },
  { clave: 'codigo_unisb', etiqueta: 'Código Unisimón', ayuda: 'Si lo dejas vacío se genera solo' },
  { clave: 'marca', etiqueta: 'Marca' },
  { clave: 'descripcion_corta', etiqueta: 'Descripción corta' },
  { clave: 'fecha_instalacion', etiqueta: 'Fecha de instalación', tipo: 'date' },
];

const TIPOS = Object.entries(ETIQUETA_ELEMENTO).map(([valor, etiqueta]) => ({ valor, etiqueta }));
const LIMITE_TIPO = { aire_acondicionado: 2, proyector: 2, cortina_sol: 2, cortina_proyector: 2 };

export default function ModificarLaboratorio() {
  const confirmar = useConfirmar();
  const [labs, setLabs] = useState([]);
  const [labId, setLabId] = useState('');
  const [lab, setLab] = useState(null);
  const [original, setOriginal] = useState(null);      // laboratorio tal como está guardado
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [detalle, setDetalle] = useState(null);
  const [formulario, setFormulario] = useState(null);  // { tipo: 'pc-nuevo'|'pc-editar'|'el-nuevo'|'el-editar', ... }

  useEffect(() => {
    api.get('/laboratorios')
      .then(({ data }) => { setLabs(data); if (data[0]) setLabId(String(data[0].id)); })
      .catch((e) => setError(mensajeError(e)));
  }, []);

  const cargar = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/laboratorios/${id}`);
      setLab(data);
      setOriginal(data);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    }
  }, []);

  useEffect(() => { if (labId) cargar(labId); }, [labId, cargar]);

  // Lo que cambió de lugar respecto a lo guardado (se calcula comparando)
  const dif = lab && original ? diferencias(original, lab) : { movimientos: [], orden: {}, cambios: 0 };
  const cambios = dif.cambios;

  const cambiarLab = async (e) => {
    if (cambios && !(await confirmar({
      tono: 'aviso', titulo: '¿Descartar los cambios?', mensaje: 'Tienes cambios de posición sin guardar en este laboratorio.',
      advertencia: 'Si cambias de laboratorio ahora, esos cambios se perderán.', textoOk: 'Sí, descartar', textoCancelar: 'Seguir editando',
    }))) return;
    setEditando(false);
    setAviso('');
    setFormulario(null);
    setLabId(e.target.value);
  };

  const mover = (item, destino) => setLab((actual) => aplicarMovimiento(actual, item, destino));

  const cancelar = async () => {
    await cargar(labId);
    setEditando(false);
  };

  const guardar = async () => {
    if (!dif.movimientos.length && !Object.keys(dif.orden).length) { setEditando(false); return; }
    setGuardando(true);
    setError('');
    try {
      const { data: r } = await api.put(`/laboratorios/${labId}/distribucion`, { movimientos: dif.movimientos, orden: dif.orden });
      const pedidos = dif.movimientos.filter((m) => m.tipo === 'mesa');
      const fallo = pedidos.some((m) => !(r.escritorios || []).some((e) => e.id === m.id && e.zona === m.zona));
      await cargar(labId);
      if (fallo) {
        setError('El servidor respondió, pero no guardó la posición del escritorio. Detén el backend, vuelve a iniciarlo (npm run dev) y revisa que ejecutaste cambios_05_posiciones.sql.');
        return;
      }
      setEditando(false);
      setAviso('Cambios guardados.');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  // ---- Añadir / editar / borrar: se guardan al instante (primero hay que guardar los cambios de lugar) ----
  const puedeEditarDatos = () => {
    if (cambios) {
      setError('Primero guarda o cancela los cambios de posición, y luego añade, edita o borra.');
      return false;
    }
    setError('');
    return true;
  };

  const ejecutar = async (peticion, mensaje) => {
    try {
      await peticion();
      await cargar(labId);
      setAviso(mensaje);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const nuevaMesa = (lado) => {
    if (!puedeEditarDatos()) return;
    ejecutar(() => api.post('/mesas', { laboratorio_id: Number(labId), lado }),
      lado === 'profesor' ? 'Escritorio del profesor añadido.' : `Mesa ${lado} añadida.`);
  };

  const quitarMesa = async (mesa) => {
    if (!puedeEditarDatos()) return;
    if (!(await confirmar({
      titulo: '¿Quitar esta mesa?', mensaje: `Se quitará la mesa vacía «${nombreMesa(mesa)}».`,
      advertencia: 'La mesa se eliminará del laboratorio. No se puede deshacer.', textoOk: 'Sí, quitar',
    }))) return;
    ejecutar(() => api.delete(`/mesas/${mesa.id}`), 'Mesa eliminada.');
  };

  const abrirEditar = async (tipo, id) => {
    if (!puedeEditarDatos()) return;
    try {
      const { data } = await api.get(tipo === 'equipo' ? `/equipos/${id}` : `/elementos/${id}`);
      setFormulario({ tipo: tipo === 'equipo' ? 'pc-editar' : 'el-editar', datos: data });
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const borrar = async (tipo, datos, etiqueta) => {
    if (!puedeEditarDatos()) return;
    if (!(await confirmar({
      titulo: tipo === 'equipo' ? '¿Borrar este equipo?' : '¿Borrar este elemento?', mensaje: `Vas a borrar ${etiqueta}.`,
      advertencia: `Tanto ${tipo === 'equipo' ? 'el equipo' : 'el elemento'} como toda su información (datos, programas y reportes) se eliminarán del sistema. Esta acción no se puede deshacer.`,
      textoOk: 'Sí, borrar',
    }))) return;
    ejecutar(
      () => api.delete(tipo === 'equipo' ? `/equipos/${datos.id}` : `/elementos/${datos.id}`),
      tipo === 'equipo' ? 'Equipo borrado. Los números se reordenaron solos.' : 'Componente borrado.',
    );
  };

  const guardarFormulario = async (valores) => {
    const f = formulario;
    if (f.tipo === 'pc-nuevo') await api.post('/equipos', f.mesa ? { ...valores, mesa_id: f.mesa.id } : { ...valores, laboratorio_id: Number(labId) });
    else if (f.tipo === 'pc-editar') await api.put(`/equipos/${f.datos.id}`, valores);
    else if (f.tipo === 'el-nuevo') await api.post('/elementos', { ...valores, laboratorio_id: Number(labId) });
    else await api.put(`/elementos/${f.datos.id}`, valores);
    await cargar(labId);
    setAviso({ 'pc-nuevo': 'PC añadido.', 'pc-editar': 'PC actualizado.', 'el-nuevo': 'Componente añadido.', 'el-editar': 'Componente actualizado.' }[f.tipo]);
    setFormulario(null);
  };

  // ---- Botones dentro del mapa ----
  const botonVer = ({ tipo, datos }) => (
    <button
      className="btn btn--claro btn--xs btn--icono"
      onClick={() => setDetalle({ tipo, id: datos.id })}
      aria-label="Ver detalle"
      title="Ver detalle"
    >
      <IconoOjo />
    </button>
  );

  const botonesEdicion = ({ tipo, datos }) => {
    const nombre = tipo === 'equipo' ? (datos.etiqueta || datos.nombre) : datos.nombre;
    return (
      <span className="mini-acciones">
        <button type="button" title="Editar" aria-label={`Editar ${nombre}`} onClick={() => abrirEditar(tipo, datos.id)}><IconoLapiz /></button>
        <button type="button" className="peligro" title="Borrar" aria-label={`Borrar ${nombre}`} onClick={() => borrar(tipo, datos, nombre)}><IconoBasura /></button>
      </span>
    );
  };

  const accionesMesa = (mesa) => (
    <>
      {mesa.equipos.length < MAX_POR_MESA && (
        <button type="button" className="btn btn--claro btn--xs" onClick={() => puedeEditarDatos() && setFormulario({ tipo: 'pc-nuevo', mesa })}>
          + PC
        </button>
      )}
      {mesa.equipos.length === 0 && (
        <button type="button" className="btn btn--claro btn--xs" onClick={() => quitarMesa(mesa)}>Quitar mesa</button>
      )}
    </>
  );

  const vacio = lab && lab.mesas.length === 0 && lab.elementos.length === 0;
  const esPortatiles = lab?.tipo_equipos === 'portatiles';
  const hayEscritorio = lab?.mesas.some((m) => m.lado === 'profesor');
  const tiposDisponibles = lab
    ? TIPOS.filter((t) => !LIMITE_TIPO[t.valor] || lab.elementos.filter((e) => e.tipo === t.valor).length < LIMITE_TIPO[t.valor])
    : TIPOS;

  const abrirNuevoElemento = () => {
    if (!puedeEditarDatos()) return;
    if (!tiposDisponibles.length) { setError('Ya tiene el máximo de cada componente (2). Solo las luces no tienen límite.'); return; }
    setFormulario({ tipo: 'el-nuevo' });
  };

  const formularioProps = () => {
    const f = formulario;
    if (f.tipo === 'pc-nuevo') {
      if (!f.mesa) {
        return { titulo: 'Añadir portátil', campos: CAMPOS_PC, textoGuardar: 'Añadir portátil',
          nota: 'Los portátiles no tienen un lugar fijo. Su etiqueta es su código Unisimón (si lo dejas vacío se genera uno como AR-PT-01).' };
      }
      return { titulo: `Añadir PC a ${nombreMesa(f.mesa)}`, campos: CAMPOS_PC, textoGuardar: 'Añadir PC',
        nota: 'El PC toma su número (PC-01, PC-02…) según su lugar. Se pone al final de la mesa; luego puedes arrastrarlo.' };
    }
    if (f.tipo === 'pc-editar') {
      return { titulo: `Editar ${f.datos.etiqueta || f.datos.nombre}`, campos: CAMPOS_PC, inicial: f.datos,
        nota: esPortatiles ? 'La etiqueta del portátil es su código Unisimón.' : 'El número del PC depende de su lugar en el laboratorio, por eso no se edita aquí: arrástralo para cambiarlo.' };
    }
    if (f.tipo === 'el-nuevo') {
      return { titulo: 'Añadir componente', textoGuardar: 'Añadir',
        campos: [{ clave: 'tipo', etiqueta: 'Tipo de componente', tipo: 'select', opciones: tiposDisponibles }, ...CAMPOS_ELEMENTO] };
    }
    return { titulo: `Editar ${f.datos.nombre}`, campos: CAMPOS_ELEMENTO, inicial: f.datos };
  };

  return (
    <section className="panel panel--mapa">
      <div className="barra">
        <label className="campo">
          <span>Selecciona uno de los laboratorios</span>
          <select value={labId} onChange={cambiarLab}>
            {labs.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
          </select>
        </label>
        {!editando && lab && !vacio && (
          <button className="btn btn--primario" onClick={() => { setEditando(true); setAviso(''); }}>
            Habilitar edición de laboratorio
          </button>
        )}
      </div>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {aviso && <p className="mensaje mensaje--ok">{aviso}</p>}
      {!lab && !error && <p className="vacio">Cargando laboratorio…</p>}

      {lab && (
        <>
          <h1 className="mapa__titulo">{lab.nombre}</h1>

          {editando && (
            <p className="edicion__aviso">
              <b>Modo edición.</b>{' '}
              {esPortatiles
                ? 'Los portátiles no tienen lugar fijo: usa ✏️ y 🗑️ para editarlos o borrarlos y «+ Portátil» para añadir. Puedes mover los componentes y el escritorio del profesor a otra zona arrastrándolos.'
                : `Arrastra un equipo y suéltalo sobre el PC cuyo lugar quieres ocupar: los números (PC-01, PC-02…) se reordenan solos. También puedes mover los componentes y el escritorio del profesor a otra zona, y usar ✏️ y 🗑️ para editar o borrar, o «+ PC» para añadir. Máximo ${MAX_POR_MESA} equipos por mesa.`}
              {cambios > 0 && <span className="edicion__cambios"> {cambios} {cambios === 1 ? 'cambio' : 'cambios'} de posición sin guardar</span>}
            </p>
          )}

          {editando && (
            <div className="herramientas">
              {esPortatiles
                ? <button className="btn btn--claro btn--sm" onClick={() => puedeEditarDatos() && setFormulario({ tipo: 'pc-nuevo', mesa: null })}>+ Portátil</button>
                : (
                  <>
                    <button className="btn btn--claro btn--sm" onClick={() => nuevaMesa('izquierda')}>+ Mesa izquierda</button>
                    <button className="btn btn--claro btn--sm" onClick={() => nuevaMesa('derecha')}>+ Mesa derecha</button>
                  </>
                )}
              {!hayEscritorio && <button className="btn btn--claro btn--sm" onClick={() => nuevaMesa('profesor')}>+ Escritorio del profesor</button>}
              <button className="btn btn--claro btn--sm" onClick={abrirNuevoElemento}>+ Componente</button>
            </div>
          )}

          {vacio
            ? <ConfigurarLaboratorio lab={lab} onListo={async () => { await cargar(labId); setAviso('Laboratorio creado. Ahora puedes moverlo, editarlo o añadir más cosas.'); }} />
            : (
              <MapaLab
                lab={lab}
                editable={editando}
                onMover={mover}
                accion={editando ? botonesEdicion : botonVer}
                accionMesa={accionesMesa}
              />
            )}

          {editando && (
            <div className="barra barra--pie">
              <button className="btn btn--oscuro" onClick={cancelar} disabled={guardando}>
                {cambios ? 'Cancelar' : 'Salir de la edición'}
              </button>
              <button className="btn btn--primario" onClick={guardar} disabled={guardando || !cambios}>
                {guardando ? 'Guardando…' : 'Guardar posiciones'}
              </button>
            </div>
          )}
        </>
      )}

      {detalle && <DetalleModal tipo={detalle.tipo} id={detalle.id} onClose={() => setDetalle(null)} />}
      {formulario && formulario.tipo.startsWith('pc-') && (
        <EquipoFormModal key={formulario.tipo + (formulario.datos?.id || formulario.mesa?.id || '')}
          datos={formulario.tipo === 'pc-editar' ? formulario.datos : null} mesa={formulario.mesa}
          esPortatil={esPortatiles} onGuardar={guardarFormulario} onClose={() => setFormulario(null)} />
      )}
      {formulario && !formulario.tipo.startsWith('pc-') && (
        <FormularioModal key={formulario.tipo + (formulario.datos?.id || formulario.mesa?.id || '')} {...formularioProps()}
          onGuardar={guardarFormulario} onClose={() => setFormulario(null)} />
      )}
    </section>
  );
}
