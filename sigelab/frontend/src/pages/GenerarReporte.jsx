import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import { IconoComponente, IconoElemento, IconoPC, IconoPortatil } from '../components/Iconos';
import { COMPONENTES_HW, FALLAS_ELEMENTO, FALLAS_SW, PRIORIDADES, etiquetaComponente, fallasComponente } from '../utils/fallas';
import { ETIQUETA_ELEMENTO, nombreMesa } from '../utils/mapa';

const sinFallas = () => Object.fromEntries(COMPONENTES_HW.map((c) => [c.clave, '']));

export default function GenerarReporte() {
  const { tipo, id } = useParams();
  const navigate = useNavigate();
  const esEquipo = tipo === 'equipo';

  const [objetivo, setObjetivo] = useState(null);
  const [errorCarga, setErrorCarga] = useState('');
  const [categoria, setCategoria] = useState('software');
  const [fallosHw, setFallosHw] = useState(sinFallas);   // '' = Ninguno
  const [falloSw, setFalloSw] = useState(FALLAS_SW[0]);
  const [falloElemento, setFalloElemento] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    if (tipo !== 'equipo' && tipo !== 'elemento') return;
    api.get(`/${esEquipo ? 'equipos' : 'elementos'}/${id}`)
      .then(({ data }) => setObjetivo(data))
      .catch((e) => setErrorCarga(mensajeError(e)));
  }, [tipo, id, esEquipo]);

  if (tipo !== 'equipo' && tipo !== 'elemento') return <Navigate to="/" replace />;

  const laboratorio = esEquipo ? objetivo?.mesa?.laboratorio : objetivo?.laboratorio;
  const esPortatil = esEquipo && objetivo?.mesa?.lado === 'portatiles';
  const volverA = laboratorio ? `/laboratorios/${laboratorio.id}` : '/';

  const seleccion = COMPONENTES_HW.filter((c) => fallosHw[c.clave]).map((c) => ({ tipo: c.clave, falla: fallosHw[c.clave] }));
  const faltaComponente = esEquipo && categoria === 'hardware' && seleccion.length === 0;
  const puedeEnviar = descripcion.trim() && !faltaComponente && !enviando;

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const cuerpo = { prioridad, descripcion };
      if (esEquipo) {
        cuerpo.equipo_id = objetivo.id;
        cuerpo.categoria = categoria;
        cuerpo.detalle = categoria === 'hardware' ? { componentes: seleccion } : { fallo_comun: falloSw };
      } else {
        cuerpo.elemento_id = objetivo.id;
        cuerpo.categoria = 'hardware';
        if (falloElemento) cuerpo.detalle = { falla: falloElemento };
      }
      await api.post('/reportes', cuerpo);
      setEnviado(true);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  };

  if (errorCarga) {
    return <section className="panel panel--centro"><p className="mensaje mensaje--error">{errorCarga}</p><Link to="/" className="volver">← Volver</Link></section>;
  }
  if (!objetivo) return <p className="vacio">Cargando…</p>;

  const titulo = esEquipo
    ? 'Generar reporte de fallo en equipo de cómputo'
    : `Generar reporte de fallo · ${objetivo.nombre || ETIQUETA_ELEMENTO[objetivo.tipo]}`;

  if (enviado) {
    return (
      <section className="panel panel--centro">
        <h1 className="panel__titulo">Reporte enviado</h1>
        <p className="mensaje mensaje--ok reporte__exito">El personal lo revisará y te responderá.</p>
        <div className="reporte__botones">
          <Link to={volverA} className="btn btn--primario">Volver al laboratorio</Link>
          <Link to="/" className="btn btn--claro">Ir a laboratorios</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="panel reporte">
      <h1 className="reporte__titulo">{titulo}</h1>

      {/* Datos del equipo o elemento */}
      <div className="reporte__info">
        <div className="reporte__figura">
          {esEquipo ? (
            <div className={`reporte__pc${esPortatil ? ' reporte__pc--portatil' : ''}`}>
              {esPortatil ? <IconoPortatil /> : <IconoPC />}
              <span>{objetivo.etiqueta || objetivo.nombre}</span>
            </div>
          ) : (
            <div className="reporte__elemento"><IconoElemento tipo={objetivo.tipo} /></div>
          )}
        </div>
        <dl className="reporte__datos">
          <div><dt>Lab:</dt><dd>{laboratorio?.nombre}</dd></div>
          {esEquipo
            ? <div><dt>Nombre del PC:</dt><dd>{objetivo.nombre}</dd></div>
            : <div><dt>Elemento:</dt><dd>{ETIQUETA_ELEMENTO[objetivo.tipo]}</dd></div>}
          {esEquipo && <div><dt>Mesa:</dt><dd>{nombreMesa(objetivo.mesa)}</dd></div>}
          <div><dt>Código UniSB:</dt><dd>{objetivo.codigo_unisb}</dd></div>
        </dl>
      </div>

      <form onSubmit={enviar}>
        {esEquipo && (
          <label className="reporte__pregunta">
            <span>¿El fallo en el equipo es de software o de hardware?</span>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="software">Software</option>
              <option value="hardware">Hardware</option>
            </select>
          </label>
        )}

        <div className="formulario">
          <h2>Formulario de reporte</h2>

          {esEquipo && categoria === 'software' && (
            <label className="formulario__campo">
              <span>Selecciona una opción asociada al fallo</span>
              <select value={falloSw} onChange={(e) => setFalloSw(e.target.value)}>
                {FALLAS_SW.map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
          )}

          {esEquipo && categoria === 'hardware' && (
            <>
              <p className="formulario__texto">Selecciona en cada elemento de hardware una opción asociada al fallo</p>
              <div className="hw">
                {COMPONENTES_HW.map(({ clave }) => {
                  const etiqueta = etiquetaComponente(clave, esPortatil);
                  return (
                  <div key={clave} className={`hw__item${fallosHw[clave] ? ' activo' : ''}`}>
                    <IconoComponente clave={clave} portatil={esPortatil} />
                    <span className="hw__nombre">{etiqueta}</span>
                    <select
                      value={fallosHw[clave]}
                      onChange={(e) => setFallosHw((p) => ({ ...p, [clave]: e.target.value }))}
                      aria-label={`Falla de ${etiqueta}`}
                    >
                      <option value="">Ninguno</option>
                      {fallasComponente(clave, esPortatil).map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  );
                })}
              </div>
              <p className="formulario__aviso">
                Si un elemento no presenta fallas, deja la opción «Ninguno».
              </p>
            </>
          )}

          {!esEquipo && (
            <label className="formulario__campo">
              <span>Selecciona una opción asociada al fallo (opcional)</span>
              <select value={falloElemento} onChange={(e) => setFalloElemento(e.target.value)}>
                <option value="">— Elige una —</option>
                {(FALLAS_ELEMENTO[objetivo.tipo] || []).map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
          )}

          <label className="formulario__campo">
            <span>Prioridad del reporte</span>
            <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
              {PRIORIDADES.map((p) => <option key={p.valor} value={p.valor}>{p.etiqueta}</option>)}
            </select>
          </label>

          <div className="prioridades">
            <span className="prioridades__icono" aria-hidden="true">!</span>
            <div>
              <p>Las opciones de prioridad del reporte se expresan de la siguiente forma:</p>
              <ul>
                {PRIORIDADES.map((p) => <li key={p.valor}><b>{p.etiqueta}</b> ({p.ayuda})</li>)}
              </ul>
            </div>
          </div>

          <textarea
            className="formulario__texto-area"
            rows={5}
            maxLength={2000}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Escribe de forma detallada una descripción del fallo"
          />

          {faltaComponente && <p className="ayuda">Elige una falla en al menos un elemento de hardware.</p>}
          {error && <p className="mensaje mensaje--error">{error}</p>}
        </div>

        <div className="reporte__botones">
          <button type="button" className="btn btn--oscuro" onClick={() => navigate(volverA)}>Cancelar reporte</button>
          <button className="btn btn--primario" disabled={!puedeEnviar}>
            {enviando ? 'Enviando…' : 'Generar reporte'}
          </button>
        </div>
      </form>
    </section>
  );
}
