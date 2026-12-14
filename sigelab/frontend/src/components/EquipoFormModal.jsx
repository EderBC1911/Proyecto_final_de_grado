import { useEffect, useMemo, useRef, useState } from 'react';
import api, { mensajeError } from '../api/client';
import { IconoComponente, IconoPC, IconoPortatil } from './Iconos';
import Modal from './Modal';
import { etiquetaComponente } from '../utils/fallas';

const ESTADOS = [['operativo', 'Operativo'], ['con_fallas', 'Con fallas'], ['fuera_de_servicio', 'Fuera de servicio']];
const PERIFERICOS = [
  ['pantalla', 'Pantalla', 'estado_pantalla'], ['raton', 'Ratón', 'estado_raton'], ['teclado', 'Teclado', 'estado_teclado'],
  ['torre', 'Torre', 'estado_pc'], ['internet', 'Internet', 'estado_internet'],
];
const TIPOS_BASE = ['Escritorio', 'Portátil', 'Todo en uno'];
const CAPACIDADES_BASE = ['Alta', 'Media', 'Baja'];
const SO_BASE = ['Windows 11', 'Windows 10', 'Ubuntu'];
const HARD = ['marca', 'procesador', 'ram', 'grafica', 'disco', 'sistema_operativo', 'tipo', 'capacidad'];

const unir = (...listas) => [...new Set(listas.flat().filter(Boolean))];

// Campo de texto con lista desplegable de valores que ya existen en otros equipos (se puede escribir uno nuevo)
function Combo({ id, valor, onChange, opciones }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (caja.current && !caja.current.contains(e.target)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);
  return (
    <div className="combo" ref={caja}>
      <input id={id} value={valor} onChange={(e) => onChange(e.target.value)} maxLength={80} autoComplete="off" />
      {opciones.length > 0 && (
        <button type="button" className="combo__flecha" onClick={() => setAbierto(!abierto)} aria-label="Ver opciones ya usadas" tabIndex={-1}>▾</button>
      )}
      {abierto && (
        <ul className="combo__lista">
          {opciones.map((o) => (
            <li key={o}><button type="button" className={o === valor ? 'activa' : ''} onClick={() => { onChange(o); setAbierto(false); }}>{o}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Lista editable (usuarios o programas): agregar con el campo de texto y borrar eligiendo uno + confirmar
function ListaEditable({ titulo, nuevo, lista, setLista, sugerencias, idBase }) {
  const [texto, setTexto] = useState('');
  const [aBorrar, setABorrar] = useState('');
  const [confirmar, setConfirmar] = useState(false);

  const agregar = () => {
    const t = texto.trim();
    if (!t) return;
    if (!lista.some((x) => x.toLowerCase() === t.toLowerCase())) setLista([...lista, t]);
    setTexto('');
  };
  const borrar = () => {
    if (!aBorrar || !confirmar) return;
    setLista(lista.filter((x) => x !== aBorrar));
    setABorrar(''); setConfirmar(false);
  };
  const libres = sugerencias.filter((s) => !lista.some((x) => x.toLowerCase() === s.toLowerCase()));

  return (
    <section className="eqf__caja">
      <h3>{titulo}</h3>
      <div className="eqf__lista2">
        <ul className="eqf__items" aria-label={titulo}>
          {lista.length ? lista.map((x) => <li key={x}>{x}</li>) : <li className="eqf__vacio">Sin registros</li>}
        </ul>
        <div className="eqf__acciones">
          <label className="campo" htmlFor={`${idBase}-nuevo`}><span>{nuevo}</span>
            <input id={`${idBase}-nuevo`} value={texto} onChange={(e) => setTexto(e.target.value)} list={`${idBase}-sug`} maxLength={100}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregar(); } }} />
            <datalist id={`${idBase}-sug`}>{libres.map((s) => <option key={s} value={s} />)}</datalist>
          </label>
          <button type="button" className="btn btn--oscuro btn--sm" onClick={agregar} disabled={!texto.trim()}>Agregar</button>
          <label className="campo" htmlFor={`${idBase}-borrar`}><span>Seleccionar a eliminar</span>
            <select id={`${idBase}-borrar`} value={aBorrar} onChange={(e) => { setABorrar(e.target.value); setConfirmar(false); }}>
              <option value="">—</option>
              {lista.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <div className="eqf__borrar">
            <label className="hr__check"><input type="checkbox" checked={confirmar} onChange={(e) => setConfirmar(e.target.checked)} disabled={!aBorrar} /><span>Confirmar</span></label>
            <button type="button" className="btn btn--claro btn--sm" onClick={borrar} disabled={!aBorrar || !confirmar}>Borrar</button>
          </div>
        </div>
      </div>
    </section>
  );
}

// Crear / editar un equipo (PC o portátil)
export default function EquipoFormModal({ datos, esPortatil, onGuardar, onClose }) {
  const nuevo = !datos;
  const [v, setV] = useState(() => ({
    nombre: datos?.nombre || '', codigo_unisb: datos?.codigo_unisb || '', mac_address: datos?.mac_address || '',
    fecha_instalacion: datos?.fecha_instalacion ? String(datos.fecha_instalacion).slice(0, 10) : '',
    marca: datos?.marca || '', procesador: datos?.procesador || '', ram: datos?.ram || '', grafica: datos?.grafica || '',
    disco: datos?.disco || '', sistema_operativo: datos?.sistema_operativo || '',
    tipo: datos?.tipo || (esPortatil ? 'Portátil' : 'Escritorio'), capacidad: datos?.capacidad || 'Alta',
    estado_pantalla: datos?.estado_pantalla || 'operativo', estado_raton: datos?.estado_raton || 'operativo',
    estado_teclado: datos?.estado_teclado || 'operativo', estado_pc: datos?.estado_pc || 'operativo',
    estado_internet: datos?.estado_internet || 'operativo',
  }));
  const [programas, setProgramas] = useState(() => (datos?.programas || []).map((p) => p.nombre));
  const [cuentas, setCuentas] = useState(() => (datos?.cuentas || []).map((c) => c.nombre));
  const [op, setOp] = useState({});
  const [otros, setOtros] = useState([]);
  const [copiarDe, setCopiarDe] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get('/equipos/opciones').then(({ data }) => setOp(data)).catch(() => {});
    api.get('/equipos').then(({ data }) => setOtros(data.filter((e) => e.id !== datos?.id))).catch(() => {});
  }, [datos?.id]);

  const poner = (k) => (valor) => setV((x) => ({ ...x, [k]: valor }));
  const opciones = useMemo(() => ({
    ...Object.fromEntries(HARD.map((k) => [k, op[k] || []])),
    tipo: unir(TIPOS_BASE, op.tipo || []), capacidad: unir(CAPACIDADES_BASE, op.capacidad || []),
    sistema_operativo: unir(op.sistema_operativo || [], SO_BASE),
  }), [op]);

  // Copia hardware, software, programas y usuarios de otro equipo ya creado (no copia código, nombre, MAC ni fecha)
  const copiar = async (id) => {
    setCopiarDe(id);
    if (!id) return;
    try {
      const { data } = await api.get(`/equipos/${id}`);
      setV((x) => ({ ...x, ...Object.fromEntries(HARD.map((k) => [k, data[k] || x[k]])) }));
      setProgramas((data.programas || []).map((p) => p.nombre));
      setCuentas((data.cuentas || []).map((c) => c.nombre));
    } catch (e) { setError(mensajeError(e)); }
  };

  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true); setError('');
    try { await onGuardar({ ...v, programas, cuentas }); } catch (err) { setError(mensajeError(err)); setGuardando(false); }
  };

  const titulo = datos?.etiqueta || datos?.nombre;
  const campo = (k, etiqueta, nodo, id = `eq-${k}`) => <div className="campo"><label htmlFor={id}>{etiqueta}</label>{nodo}</div>;
  const combo = (k, etiqueta) => campo(k, etiqueta, <Combo id={`eq-${k}`} valor={v[k]} onChange={poner(k)} opciones={opciones[k]} />);
  const seleccion = (k, etiqueta) => campo(k, etiqueta, (
    <select id={`eq-${k}`} value={v[k]} onChange={(e) => poner(k)(e.target.value)}>
      {unir(opciones[k], [v[k]]).map((o) => <option key={o}>{o}</option>)}
    </select>
  ));

  return (
    <Modal titulo={nuevo ? (esPortatil ? 'Añadir portátil' : 'Crear equipo') : (esPortatil ? 'Editar portátil' : 'Editar equipo')} onClose={onClose} ancho="900px">
      <form className="modal__cuerpo eqf" onSubmit={enviar}>
        <div className="eqf__titulo">
          <span className="eqf__icono">{esPortatil ? <IconoPortatil /> : <IconoPC />}</span>
          <h3>{nuevo ? (esPortatil ? 'Portátil nuevo' : 'Equipo nuevo') : `${esPortatil ? 'Portátil' : 'Equipo'} ${titulo}`}</h3>
          {nuevo && !esPortatil && <p>Toma su número (PC-01, PC-02…) según su lugar en el laboratorio.</p>}
        </div>

        <div className="eqf__fila">
          <section className="eqf__caja eqf__caja--ident">
            <h3>Datos de identificación</h3>
            <label className="campo"><span>Nombre del equipo</span><input value={v.nombre} onChange={(e) => poner('nombre')(e.target.value)} placeholder="Se genera solo si lo dejas vacío" maxLength={80} /></label>
            <label className="campo"><span>Código UniSB</span><input value={v.codigo_unisb} onChange={(e) => poner('codigo_unisb')(e.target.value)} placeholder="Se genera solo si lo dejas vacío" maxLength={40} /></label>
            <label className="campo"><span>MAC</span><input value={v.mac_address} onChange={(e) => poner('mac_address')(e.target.value)} placeholder="AA:BB:CC:DD:EE:FF" maxLength={17} /></label>
            <label className="campo"><span>Fecha de instalación</span><input type="date" value={v.fecha_instalacion} onChange={(e) => poner('fecha_instalacion')(e.target.value)} /></label>
          </section>

          <section className="eqf__caja eqf__caja--hard">
            <h3>Datos de hardware y software</h3>
            {otros.length > 0 && (
              <label className="campo eqf__copiar"><span>Copiar de otro equipo (ahorra escribir)</span>
                <select value={copiarDe} onChange={(e) => copiar(e.target.value)}>
                  <option value="">Elegir un equipo…</option>
                  {otros.map((o) => <option key={o.id} value={o.id}>{o.etiqueta || o.nombre} · {o.mesa?.laboratorio?.nombre}{o.marca ? ` · ${o.marca}` : ''}</option>)}
                </select>
              </label>
            )}
            <div className="eqf__rejilla">
              {combo('marca', 'Marca')}
              {combo('procesador', 'Procesador')}
              {seleccion('tipo', 'Tipo')}
              {combo('ram', 'RAM')}
              {seleccion('capacidad', 'Capacidad')}
              {combo('disco', 'Disco')}
              {combo('sistema_operativo', 'Sistema operativo')}
              {combo('grafica', 'Gráfica')}
            </div>
          </section>
        </div>

        <div className="eqf__fila eqf__fila--listas">
          <ListaEditable titulo="Usuarios" nuevo="Ingresar usuario nuevo" lista={cuentas} setLista={setCuentas} sugerencias={op.cuentas || []} idBase="eq-cuenta" />
          <ListaEditable titulo="Programas instalados" nuevo="Ingresar programa nuevo" lista={programas} setLista={setProgramas} sugerencias={op.programas || []} idBase="eq-prog" />
        </div>

        <section className="eqf__caja">
          <h3>Estado de periféricos</h3>
          <div className="eqf__perifericos">
            {PERIFERICOS.map(([icono, etiquetaBase, campoEstado]) => {
              const etiqueta = esPortatil ? etiquetaComponente(icono, true) : etiquetaBase;
              return (
              <label key={campoEstado} className="eqf__perif" htmlFor={`eq-${campoEstado}`}>
                <span className="eqf__pico"><IconoComponente clave={icono} portatil={esPortatil} /></span>
                <b>{etiqueta}</b>
                <select id={`eq-${campoEstado}`} value={v[campoEstado]} onChange={(e) => poner(campoEstado)(e.target.value)}>
                  {ESTADOS.map(([val, t]) => <option key={val} value={val}>{t}</option>)}
                </select>
              </label>
              );
            })}
          </div>
        </section>

        {error && <p className="mensaje mensaje--error">{error}</p>}
        <div className="modal__pie eqf__pie">
          <button type="button" className="btn btn--claro" onClick={onClose} disabled={guardando}>Cancelar</button>
          <button type="submit" className="btn btn--oscuro" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}
