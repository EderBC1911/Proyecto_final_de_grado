import { useState } from 'react';
import api, { mensajeError } from '../api/client';

const ELEMENTOS = [
  { clave: 'aire_acondicionado', etiqueta: 'Aires acondicionados', max: 2 },
  { clave: 'proyector', etiqueta: 'Proyectores', max: 2 },
  { clave: 'cortina_sol', etiqueta: 'Cortinas de sol', max: 2 },
  { clave: 'cortina_proyector', etiqueta: 'Cortinas de proyector', max: 2 },
  { clave: 'luz', etiqueta: 'Luces', max: 20 },
];

// Laboratorio sin nada: pregunta cuántos PCs y componentes tendrá y los crea de una vez.
export default function ConfigurarLaboratorio({ lab, onListo }) {
  const [pcs, setPcs] = useState(lab.tipo_equipos === 'portatiles' ? 20 : 18);
  const [porMesa, setPorMesa] = useState(3);
  const [escritorio, setEscritorio] = useState(true);
  const [elementos, setElementos] = useState({ aire_acondicionado: 2, proyector: 1, cortina_sol: 1, cortina_proyector: 1, luz: 1 });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const portatiles = lab.tipo_equipos === 'portatiles';
  const nMesas = Math.ceil((Number(pcs) || 0) / porMesa);
  const izq = Math.ceil(nMesas / 2);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      await api.post(`/laboratorios/${lab.id}/configurar`, {
        pcs: Number(pcs) || 0, por_mesa: Number(porMesa), escritorio,
        elementos: Object.fromEntries(Object.entries(elementos).map(([k, v]) => [k, Number(v) || 0])),
      });
      await onListo();
    } catch (err) {
      setError(mensajeError(err));
      setEnviando(false);
    }
  };

  return (
    <form className="configurar" onSubmit={enviar}>
      <h2>Este laboratorio todavía no tiene nada</h2>
      <p className="configurar__texto">Cuéntame cuántos equipos y componentes tendrá y lo armo por ti. Después podrás moverlos, editarlos o borrarlos.</p>

      <div className="rejilla-campos">
        <label className="campo">
          <span>{portatiles ? 'Portátiles' : 'Computadores para estudiantes'}</span>
          <input type="number" min="0" max="60" value={pcs} onChange={(e) => setPcs(e.target.value)} />
        </label>
        {!portatiles && (
          <label className="campo">
            <span>Computadores por mesa</span>
            <select value={porMesa} onChange={(e) => setPorMesa(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        )}
      </div>
      <p className="configurar__ayuda">
        {portatiles
          ? 'Los portátiles no tienen un lugar fijo, así que no se crean mesas: se muestran todos juntos.'
          : nMesas > 0
          ? `Se crearán ${nMesas} ${nMesas === 1 ? 'mesa' : 'mesas'} (${izq} a la izquierda y ${nMesas - izq} a la derecha) con los PCs repartidos parejo.`
          : 'Pon al menos un PC para crear mesas.'}
      </p>

      <label className="configurar__check">
        <input type="checkbox" checked={escritorio} onChange={(e) => setEscritorio(e.target.checked)} />
        Incluir el escritorio del profesor con su PC
      </label>

      <h3>Componentes del laboratorio</h3>
      <div className="rejilla-campos rejilla-campos--3">
        {ELEMENTOS.map((el) => (
          <label className="campo" key={el.clave}>
            <span>{el.etiqueta} (máx. {el.max})</span>
            <input
              type="number" min="0" max={el.max} value={elementos[el.clave]}
              onChange={(e) => setElementos((v) => ({ ...v, [el.clave]: e.target.value }))}
            />
          </label>
        ))}
      </div>

      {error && <p className="mensaje mensaje--error">{error}</p>}
      <div className="barra barra--pie">
        <button className="btn btn--primario" type="submit" disabled={enviando}>
          {enviando ? 'Creando…' : 'Crear laboratorio'}
        </button>
      </div>
    </form>
  );
}
