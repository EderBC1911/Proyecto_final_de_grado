import { useMemo, useState } from 'react';
import {
  ETIQUETA_ELEMENTO, MAX_POR_MESA, ZONAS, agruparMesas, calcularEtiquetas,
  nombreMesa, puedeMoverEquipo, ubicarElementos, zonaDeMesa,
} from '../utils/mapa';
import { IconoElemento, IconoPC, IconoPortatil } from './Iconos';

const ETIQUETA_ZONA = Object.fromEntries(ZONAS.map((z) => [z.valor, z.etiqueta]));

// Dibuja el laboratorio. Se usa en dos pantallas:
//  - Mapa para reportar: accion() pone un botón dentro de cada PC y bajo cada elemento
//  - Modificar laboratorio (editable): se pueden ARRASTRAR
//      · un PC a otro lugar de cualquier mesa (suéltalo sobre el PC que quieres desplazar)
//      · un elemento o el escritorio del profesor a otra zona
//    Las etiquetas PC-01, PC-02... se asignan por posición, así que se reordenan solas.
export default function MapaLab({ lab, accion, accionMesa, editable = false, onMover }) {
  const [arrastrando, setArrastrando] = useState(null);   // { tipo, id, mesaId | zona }
  const [sobre, setSobre] = useState(null);               // PC sobre el que se está arrastrando
  const mesas = useMemo(() => agruparMesas(lab.mesas), [lab.mesas]);
  const zonas = useMemo(() => ubicarElementos(lab.elementos), [lab.elementos]);
  const etiquetas = useMemo(() => calcularEtiquetas(lab.mesas), [lab.mesas]);

  const empezar = (e, item) => {
    e.stopPropagation();                                   // un PC dentro del escritorio no arrastra el escritorio
    e.dataTransfer.setData('text/plain', `${item.tipo}:${item.id}`);   // Firefox lo exige
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => setArrastrando(item), 0);
  };
  const terminar = () => { setArrastrando(null); setSobre(null); };
  const soltar = (e, permitido, destino) => {
    e.preventDefault();
    e.stopPropagation();
    const item = arrastrando;
    terminar();
    if (permitido && item) onMover(item, destino);
  };

  const moviendoEquipo = editable && arrastrando?.tipo === 'equipo';
  const cabe = (mesa, sobrePC = false) => puedeMoverEquipo(lab, arrastrando.id, mesa.id, sobrePC);

  const renderEquipo = (equipo, mesa, indice) => {
    const item = { tipo: 'equipo', id: equipo.id, mesaId: mesa.id };
    const activo = arrastrando?.tipo === 'equipo' && arrastrando.id === equipo.id;
    const esDestino = moviendoEquipo && !activo && cabe(mesa, true);
    return (
      <div
        key={equipo.id}
        className={`pc pc--${equipo.estado_general}${editable ? ' arrastrable' : ''}${activo ? ' arrastrando' : ''}${sobre === equipo.id && esDestino ? ' pc--destino' : ''}`}
        draggable={editable}
        onDragStart={editable ? (e) => empezar(e, item) : undefined}
        onDragEnd={editable ? terminar : undefined}
        onDragOver={esDestino ? (e) => { e.preventDefault(); e.stopPropagation(); setSobre(equipo.id); } : undefined}
        onDrop={esDestino ? (e) => soltar(e, true, { mesaId: mesa.id, indice }) : undefined}
      >
        <div className="pc__monitor">
          <IconoPC />
          <div className="pc__pantalla">
            <span className="pc__nombre">{etiquetas.get(equipo.id) || equipo.etiqueta || equipo.nombre}</span>
            {accion?.({ tipo: 'equipo', datos: equipo })}
          </div>
          {equipo.cantidad_reportes > 0 && <span className="insignia" title="Reportes">{equipo.cantidad_reportes}</span>}
        </div>
      </div>
    );
  };

  const renderMesa = (mesa) => {
    const esEscritorio = mesa.lado === 'profesor';
    const permitido = moviendoEquipo && cabe(mesa);
    const lleno = moviendoEquipo && !cabe(mesa);
    const item = { tipo: 'mesa', id: mesa.id, zona: zonaDeMesa(mesa) };
    const activa = arrastrando?.tipo === 'mesa' && arrastrando.id === mesa.id;
    const mover = editable && esEscritorio;
    return (
      <div
        key={mesa.id}
        className={`mesa${esEscritorio ? ' mesa--escritorio' : ''}${mover ? ' arrastrable' : ''}${activa ? ' arrastrando' : ''}${permitido ? ' soltar' : ''}${lleno ? ' lleno' : ''}`}
        draggable={mover}
        onDragStart={mover ? (e) => empezar(e, item) : undefined}
        onDragEnd={mover ? terminar : undefined}
        onDragOver={permitido ? (e) => { e.preventDefault(); setSobre(null); } : undefined}
        onDrop={permitido ? (e) => soltar(e, true, { mesaId: mesa.id }) : undefined}
      >
        {!esEscritorio && <h3 className="mesa__titulo">{nombreMesa(mesa)}</h3>}
        {mover && <span className="mesa__asa">⠿ Mover escritorio</span>}
        <div className="mesa__equipos">
          {mesa.equipos.map((eq, i) => renderEquipo(eq, mesa, i))}
          {editable && mesa.equipos.length === 0 && <span className="mesa__vacia">Suelta un equipo aquí</span>}
        </div>
        <div className="mesa__mueble" aria-hidden="true">
          <div className="mesa__tablero" />
          <i className="mesa__pata mesa__pata--izq" />
          <i className="mesa__pata mesa__pata--der" />
        </div>
        {lleno && <span className="mesa__aviso">Mesa llena (máx. {MAX_POR_MESA})</span>}
        {editable && accionMesa && <div className="mesa__acciones">{accionMesa(mesa)}</div>}
      </div>
    );
  };

  const renderElemento = (el, zona) => {
    const item = { tipo: 'elemento', id: el.id, zona };
    const activo = arrastrando?.tipo === 'elemento' && arrastrando.id === el.id;
    const ancho = el.tipo.startsWith('cortina');
    return (
      <div
        key={el.id}
        className={`elemento elemento--${el.estado_general}${ancho ? ' elemento--ancho' : ''}${editable ? ' arrastrable' : ''}${activo ? ' arrastrando' : ''}`}
        draggable={editable}
        onDragStart={editable ? (e) => empezar(e, item) : undefined}
        onDragEnd={editable ? terminar : undefined}
      >
        <span className="elemento__nombre">{el.nombre || ETIQUETA_ELEMENTO[el.tipo]}</span>
        <div className="elemento__icono">
          <IconoElemento tipo={el.tipo} />
          {el.cantidad_reportes > 0 && <span className="insignia" title="Reportes">{el.cantidad_reportes}</span>}
        </div>
        {accion?.({ tipo: 'elemento', datos: el })}
      </div>
    );
  };

  // Una zona recibe elementos y el escritorio del profesor (los PCs solo van a mesas)
  const renderZona = (clave, clase) => {
    const escritorios = mesas.profesor.filter((m) => zonaDeMesa(m) === clave);
    const permitido = editable && (arrastrando?.tipo === 'elemento' || arrastrando?.tipo === 'mesa') && arrastrando.zona !== clave;
    return (
      <div
        className={`zona ${clase}${editable ? ' zona--editable' : ''}${permitido ? ' soltar' : ''}`}
        onDragOver={permitido ? (e) => e.preventDefault() : undefined}
        onDrop={permitido ? (e) => soltar(e, true, { zona: clave }) : undefined}
      >
        {editable && <span className="zona__etiqueta">{ETIQUETA_ZONA[clave]}</span>}
        {escritorios.map(renderMesa)}
        {(zonas[clave] || []).map((el) => renderElemento(el, clave))}
      </div>
    );
  };

  // Laboratorio de portátiles: no tienen lugar fijo, se muestran juntos en un panel
  const renderPortatiles = () => {
    const lista = mesas.portatiles.flatMap((m) => m.equipos);
    return (
      <div className="portatiles">
        <h3 className="portatiles__titulo">Portátiles ({lista.length})</h3>
        {lista.length === 0 && <p className="mesa__vacia">Todavía no hay portátiles registrados.</p>}
        <div className="portatiles__rejilla">
          {lista.map((eq) => (
            <div key={eq.id} className={`pc portatil pc--${eq.estado_general}`}>
              <div className="portatil__icono">
                <IconoPortatil />
                {eq.cantidad_reportes > 0 && <span className="insignia" title="Reportes">{eq.cantidad_reportes}</span>}
              </div>
              <span className="pc__nombre">{etiquetas.get(eq.id) || eq.etiqueta || eq.nombre}</span>
              {accion?.({ tipo: 'equipo', datos: eq })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (lab.tipo_equipos === 'portatiles') {
    return (
      <div className="mapa__scroll">
        <div className="mapa mapa--portatiles">
          {renderZona('arriba_izquierda', 'zona--ai')}
          {renderZona('arriba_centro', 'zona--ac')}
          {renderZona('arriba_derecha', 'zona--ad')}
          <div className="zona--pt">{renderPortatiles()}</div>
          {renderZona('centro', 'zona--mc')}
          {renderZona('abajo_izquierda', 'zona--bi')}
          {renderZona('abajo_centro', 'zona--bc')}
          {renderZona('abajo_derecha', 'zona--bd')}
        </div>
      </div>
    );
  }

  return (
    <div className="mapa__scroll">
      <div className="mapa">
        {renderZona('arriba_izquierda', 'zona--ai')}
        {renderZona('arriba_centro', 'zona--ac')}
        {renderZona('arriba_derecha', 'zona--ad')}

        <div className="zona zona--mi">{mesas.izquierda.map(renderMesa)}</div>
        {renderZona('centro', 'zona--mc')}
        <div className="zona zona--md">{mesas.derecha.map(renderMesa)}</div>

        {renderZona('abajo_izquierda', 'zona--bi')}
        {renderZona('abajo_centro', 'zona--bc')}
        {renderZona('abajo_derecha', 'zona--bd')}
      </div>
    </div>
  );
}
