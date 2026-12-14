import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import MapaLab from '../components/MapaLab';

export default function LaboratorioMapa() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lab, setLab] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/laboratorios/${id}`)
      .then(({ data }) => { setLab(data); setError(''); })
      .catch((e) => setError(mensajeError(e)));
  }, [id]);

  const totalEquipos = lab ? lab.mesas.reduce((n, m) => n + m.equipos.length, 0) : 0;
  const vacio = lab && lab.mesas.length === 0 && lab.elementos.length === 0;

  const botonReportar = ({ tipo, datos }) => (
    <button className="btn btn--claro btn--xs" onClick={() => navigate(`/reportar/${tipo}/${datos.id}`)}>
      Reportar
    </button>
  );

  return (
    <>
      <Link to="/" className="volver">← Laboratorios</Link>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {!lab && !error && <p className="vacio">Cargando laboratorio…</p>}

      {lab && (
        <section className="panel panel--mapa">
          <h1 className="mapa__titulo">{lab.nombre}</h1>
          <p className="mapa__meta">
            {lab.piso != null && <>Piso {lab.piso} · </>}{lab.sede} · {totalEquipos} equipos
          </p>

          {vacio
            ? <p className="vacio">Este laboratorio todavía no tiene mesas ni elementos registrados.</p>
            : <MapaLab lab={lab} accion={botonReportar} />}

          <ul className="leyenda">
            <li><i className="punto punto--operativo" /> Operativo</li>
            <li><i className="punto punto--con_fallas" /> Con fallas</li>
            <li><i className="punto punto--fuera_de_servicio" /> Fuera de servicio</li>
          </ul>
        </section>
      )}
    </>
  );
}
