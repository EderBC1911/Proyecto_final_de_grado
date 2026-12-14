import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../api/client';
import { ESTADOS_PRESTAMO, estadoPrestamo, fechaDia, idCorto, rangoHoras } from '../utils/prestamos';
import { useConfirmar } from '../context/ConfirmContext';

const FILTROS = [['', 'Todos'], ['pendiente', 'Pendientes'], ['entregado', 'Entregados'], ['cancelado', 'Cancelados']];

// Préstamos del Profesor: ve los que ha pedido y puede cancelar los que siguen pendientes
export default function Prestamos() {
  const confirmar = useConfirmar();
  const [lista, setLista] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get('/prestamos');
      setLista(data);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const vista = useMemo(() => lista.filter((p) => !filtro || estadoPrestamo(p) === filtro), [lista, filtro]);

  const cancelar = async (p) => {
    if (!(await confirmar({
      titulo: '¿Cancelar este préstamo?', mensaje: `Vas a cancelar el préstamo ${idCorto(p.id)}.`,
      advertencia: 'El personal ya no lo tendrá en cuenta. Si lo necesitas de nuevo tendrás que solicitarlo otra vez.', textoOk: 'Sí, cancelar', textoCancelar: 'No, mantenerlo',
    }))) return;
    try {
      await api.patch(`/prestamos/${p.id}/cancelar`);
      setAviso('Solicitud cancelada.');
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <section className="panel panel--ancho panel-solicitudes">
      <header className="ps__cabecera">
        <div>
          <h1>Mis préstamos</h1>
          <p>Pide un laboratorio completo o equipos de cómputo para tus clases.</p>
        </div>
        <Link to="/prestamos/nuevo" className="btn btn--primario">+ Solicitar préstamo</Link>
      </header>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      {aviso && <p className="mensaje mensaje--ok">{aviso}</p>}

      <div className="ps__bloque">
        <div className="ps__barra">
          <h2>Mis solicitudes</h2>
          <div className="segmentos" role="group">
            {FILTROS.map(([v, t]) => (
              <button key={v} type="button" className={`segmento${filtro === v ? ' activo' : ''}`} onClick={() => setFiltro(v)}>{t}</button>
            ))}
          </div>
        </div>

        {cargando && <p className="vacio">Cargando…</p>}
        {!cargando && vista.length === 0 && (
          <p className="vacio">{lista.length === 0 ? 'Todavía no has pedido ningún préstamo.' : 'No tienes solicitudes con ese estado.'}</p>
        )}

        <div className="cartas">
          {vista.map((p) => {
            const est = estadoPrestamo(p);
            const esEquipo = Boolean(p.tipo_equipo || p.equipo_id);
            return (
              <article key={p.id} className="carta carta--prestamo">
                <aside className="carta__lateral">
                  <b>Préstamo {idCorto(p.id)}</b>
                  <span className={`semaforo semaforo--${est}`}>{ESTADOS_PRESTAMO[est]}</span>
                  <span>{fechaDia(p.fecha_inicio)}</span>
                  <span>{rangoHoras(p)}</span>
                  <small className="carta__fecha">{p.duracion_horas} {p.duracion_horas === 1 ? 'hora' : 'horas'} de préstamo</small>
                </aside>
                <div className="carta__cuerpo">
                  <p><b>{esEquipo ? 'Equipo pedido' : 'Laboratorio'}:</b> {esEquipo ? (p.tipo_equipo || p.equipo?.etiqueta || p.equipo?.nombre) : p.laboratorio?.nombre}</p>
                  <p><b>Lugar de préstamo:</b> {p.lugar || p.laboratorio?.nombre || p.equipo?.mesa?.laboratorio?.nombre || '—'}</p>
                  {p.codigo_asignatura && <p><b>Asignatura:</b> {p.codigo_asignatura}</p>}
                  <p className="carta__contacto"><span>{p.contacto_nombre}</span>{p.contacto_telefono && <span>{p.contacto_telefono}</span>}{p.contacto_correo && <span>{p.contacto_correo}</span>}</p>
                </div>
                <div className="carta__acciones">
                  {est === 'pendiente'
                    ? <button className="btn btn--claro btn--xs peligro-texto" onClick={() => cancelar(p)}>Cancelar préstamo</button>
                    : <small className="ayuda">{est === 'cancelado' ? 'Cancelado' : 'Entregado'}</small>}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
