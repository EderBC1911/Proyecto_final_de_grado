import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import AperturaModal from '../components/AperturaModal';
import ObservacionModal from '../components/ObservacionModal';
import { useAuth } from '../context/AuthContext';
import { NOMBRE_CENTRO, ROL_ETIQUETA } from '../utils/constantes';

const ESTADOS_LAB = [['habilitado', 'Habilitado'], ['no_habilitado', 'No habilitado'], ['limpieza', 'Limpieza'], ['mantenimiento', 'Mantenimiento']];

export default function Home() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [labs, setLabs] = useState(null);
  const [error, setError] = useState('');
  const [labObservacion, setLabObservacion] = useState(null);
  const [labApertura, setLabApertura] = useState(null);
  const esProfesor = usuario.rol === 'profesor';
  const [ocupadoEstado, setOcupadoEstado] = useState(null);

  // El personal actualiza el estado general del laboratorio desde la tarjeta
  const cambiarEstado = async (lab, estado_general) => {
    setOcupadoEstado(lab.id);
    setError('');
    try {
      await api.patch(`/laboratorios/${lab.id}/estado`, { estado_general });
      setLabs((l) => l.map((x) => (x.id === lab.id ? { ...x, estado_general } : x)));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupadoEstado(null);
    }
  };

  useEffect(() => {
    api.get('/laboratorios')
      .then(({ data }) => setLabs(data))
      .catch((e) => setError(mensajeError(e)));
  }, []);

  return (
    <>
      <div className="bienvenida">
        <span className="bienvenida__rol">{ROL_ETIQUETA[usuario.rol]}</span>
        <span className="bienvenida__texto">Bienvenido, {usuario.nombre}</span>
      </div>

      <section className="panel">
        <h1 className="panel__titulo">{NOMBRE_CENTRO}</h1>
        {labs?.[0] && <p className="panel__subtitulo">{labs[0].sede}</p>}

        {error && <p className="mensaje mensaje--error">{error}</p>}
        {!labs && !error && <p className="vacio">Cargando laboratorios…</p>}
        {labs?.length === 0 && <p className="vacio">Todavía no hay laboratorios registrados.</p>}

        <div className="labs">
          {labs?.map((lab) => (
            <article className="lab" key={lab.id}>
              <div className="lab__info">
                <h2>{lab.nombre}</h2>
                <p className="lab__datos">
                  {lab.piso != null && <span>Piso {lab.piso}</span>}
                  <span>{lab.sede}</span>
                </p>
                <p className="lab__equipos">{lab.total_equipos} Equipos</p>
                <p className={`lab__estado lab__estado--${lab.estado_general || 'habilitado'}`}>
                  {ESTADOS_LAB.find(([v]) => v === (lab.estado_general || 'habilitado'))?.[1]}
                </p>
              </div>
              <div className="lab__acciones">
                {esProfesor && (
                  <button className="btn btn--claro btn--sm" onClick={() => setLabApertura(lab)}>
                    Pedir apertura
                  </button>
                )}
                <button className="btn btn--primario btn--sm" onClick={() => navigate(`/laboratorios/${lab.id}`)}>
                  Reporte
                </button>
                <button className="btn btn--claro btn--sm" onClick={() => setLabObservacion(lab)}>
                  Observación
                </button>
                {!esProfesor && (
                  <label className="lab__selector" title="Estado general del laboratorio">
                    <select aria-label="Estado general del laboratorio" className={`est--${lab.estado_general || 'habilitado'}`} value={lab.estado_general || 'habilitado'} disabled={ocupadoEstado === lab.id} onChange={(e) => cambiarEstado(lab, e.target.value)}>
                      {ESTADOS_LAB.map(([v, t]) => <option key={v} value={v} className={`est--${v}`}>{t}</option>)}
                    </select>
                  </label>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {labApertura && (
        <AperturaModal laboratorio={labApertura} onClose={() => setLabApertura(null)} />
      )}

      {labObservacion && (
        <ObservacionModal laboratorio={labObservacion} onClose={() => setLabObservacion(null)} />
      )}
    </>
  );
}
