// Zonas donde se dibujan los elementos del laboratorio.
// Cada laboratorio puede ubicarlos distinto: cada elemento guarda su zona.
export const ZONAS = [
  { valor: 'arriba_izquierda', etiqueta: 'Arriba a la izquierda' },
  { valor: 'arriba_centro', etiqueta: 'Arriba al centro' },
  { valor: 'arriba_derecha', etiqueta: 'Arriba a la derecha' },
  { valor: 'centro', etiqueta: 'Centro' },
  { valor: 'abajo_izquierda', etiqueta: 'Abajo a la izquierda' },
  { valor: 'abajo_centro', etiqueta: 'Abajo al centro' },
  { valor: 'abajo_derecha', etiqueta: 'Abajo a la derecha' },
];

export const ETIQUETA_ELEMENTO = {
  aire_acondicionado: 'Aire acondicionado',
  proyector: 'Proyector',
  luz: 'Luces',
  cortina_sol: 'Cortina de sol',
  cortina_proyector: 'Cortina de proyector',
};

// Si un elemento no tiene zona guardada, se usa esta según su tipo (como en el diseño)
const ZONA_POR_DEFECTO = {
  cortina_sol: 'arriba_centro',
  proyector: 'centro',
  cortina_proyector: 'abajo_centro',
  luz: 'abajo_derecha',
};

// Devuelve { zona: [elementos] }. Los aires sin zona se reparten: el 1.º (por id) arriba a la
// izquierda y el 2.º arriba a la derecha. Mover uno no cambia el lugar por defecto del otro.
export function ubicarElementos(elementos = []) {
  const zonas = {};
  let aires = 0;
  [...elementos].sort((a, b) => a.id - b.id).forEach((el) => {
    let zona = el.zona;
    if (el.tipo === 'aire_acondicionado') {
      const n = aires;
      aires += 1;
      if (!zona) zona = n % 2 === 0 ? 'arriba_izquierda' : 'arriba_derecha';
    } else if (!zona) {
      zona = ZONA_POR_DEFECTO[el.tipo] || 'centro';
    }
    (zonas[zona] = zonas[zona] || []).push(el);
  });
  return zonas;
}

// "Mesa Izquierda #02" / "Escritorio del profesor"
export const nombreMesa = (mesa) =>
  mesa.lado === 'profesor'
    ? 'Escritorio del profesor'
    : mesa.lado === 'portatiles'
      ? 'Portátiles del laboratorio'
      : `Mesa ${mesa.lado === 'izquierda' ? 'Izquierda' : 'Derecha'} #${String(mesa.numero).padStart(2, '0')}`;

export const MAX_POR_MESA = 4;
export const ZONA_ESCRITORIO = 'abajo_izquierda';   // dónde está el escritorio del profesor si no se movió
export const zonaDeMesa = (mesa) => mesa.zona || ZONA_ESCRITORIO;

const porPosicion = (a, b) => (a.posicion ?? 0) - (b.posicion ?? 0) || a.id - b.id;

// Agrupa las mesas por lado. Izquierda y derecha: la de mayor número arriba (como en el diseño).
// Los PCs de cada mesa van ordenados por su posición.
export function agruparMesas(mesas = []) {
  const por = { izquierda: [], derecha: [], profesor: [], portatiles: [] };
  mesas.forEach((m) => por[m.lado]?.push({ ...m, equipos: [...m.equipos].sort(porPosicion) }));
  por.izquierda.sort((a, b) => b.numero - a.numero);
  por.derecha.sort((a, b) => b.numero - a.numero);
  por.profesor.sort((a, b) => a.numero - b.numero);
  return por;
}

// Etiquetas por POSICIÓN (igual que en el servidor): PC-01, PC-02... mesas izquierdas (1,2,3...),
// luego derechas (1,2,3...); dentro de cada mesa, por posición. El escritorio del profesor es PC-Prof.
// Si un PC pasa al lugar 5, se llama PC-05 y los demás se corren solos.
export function calcularEtiquetas(mesas = []) {
  const etiquetas = new Map();
  const orden = { izquierda: 0, derecha: 1 };
  const normales = mesas.filter((m) => m.lado === 'izquierda' || m.lado === 'derecha')
    .sort((a, b) => orden[a.lado] - orden[b.lado] || a.numero - b.numero);
  let n = 0;
  normales.forEach((m) => [...m.equipos].sort(porPosicion).forEach((e) => {
    n += 1;
    etiquetas.set(e.id, `PC-${String(n).padStart(2, '0')}`);
  }));
  mesas.filter((m) => m.lado === 'portatiles').forEach((m) => {
    [...m.equipos].forEach((e) => etiquetas.set(e.id, e.codigo_unisb || e.etiqueta));
  });
  mesas.filter((m) => m.lado === 'profesor').forEach((m) => {
    [...m.equipos].sort(porPosicion).forEach((e, i) => etiquetas.set(e.id, i === 0 ? 'PC-Prof' : `PC-Prof ${i + 1}`));
  });
  return etiquetas;
}

const ORDEN_LADO = { izquierda: 0, derecha: 1 };
const renumerarPosiciones = (mesas) =>
  mesas.map((m) => ({ ...m, equipos: m.equipos.map((e, i) => ({ ...e, posicion: i + 1 })) }));

// ¿Se puede soltar este PC en esa mesa? Si la mesa está llena solo se puede soltando sobre un PC
// de otra mesa normal: todos los PCs intermedios se corren un lugar (cascada).
export function puedeMoverEquipo(lab, equipoId, mesaDestId, sobrePC) {
  const dest = lab.mesas.find((m) => m.id === mesaDestId);
  const origen = lab.mesas.find((m) => m.equipos.some((e) => e.id === equipoId));
  if (!dest || !origen) return false;
  if (origen.id === dest.id || dest.equipos.length < MAX_POR_MESA) return true;
  const fija = (m) => m.lado === 'izquierda' || m.lado === 'derecha';
  return Boolean(sobrePC) && fija(origen) && fija(dest);
}

// Devuelve una copia del laboratorio con el cambio aplicado (sin tocar el original).
//  item:    { tipo: 'equipo' | 'elemento' | 'mesa', id }
//  destino: equipo -> { mesaId, indice? } (sin índice = al final de la mesa)
//           elemento y mesa (escritorio del profesor) -> { zona }
// Si el PC cae en una mesa llena, los PCs se corren en cadena hasta la mesa de origen:
// el que estaba en el 10 y se suelta en el 5 pasa a ser el 5 y los demás avanzan un lugar.
export function aplicarMovimiento(lab, item, destino) {
  if (item.tipo === 'elemento') {
    return { ...lab, elementos: lab.elementos.map((el) => (el.id === item.id ? { ...el, zona: destino.zona } : el)) };
  }
  if (item.tipo === 'mesa') {
    return { ...lab, mesas: lab.mesas.map((m) => (m.id === item.id ? { ...m, zona: destino.zona } : m)) };
  }

  const ordenadas = lab.mesas.map((m) => ({ ...m, equipos: [...m.equipos].sort(porPosicion) }));
  const origen = ordenadas.find((m) => m.equipos.some((e) => e.id === item.id));
  const dest = ordenadas.find((m) => m.id === destino.mesaId);
  if (!origen || !dest) return lab;
  const movido = origen.equipos.find((e) => e.id === item.id);

  // Mesa llena: cascada sobre la lista global de PCs (izquierdas, luego derechas)
  if (origen.id !== dest.id && dest.equipos.length >= MAX_POR_MESA) {
    if (!(origen.lado === 'izquierda' || origen.lado === 'derecha') || !(dest.lado === 'izquierda' || dest.lado === 'derecha') || destino.indice == null) return lab;
    const normales = ordenadas.filter((m) => m.lado === 'izquierda' || m.lado === 'derecha')
      .sort((a, b) => ORDEN_LADO[a.lado] - ORDEN_LADO[b.lado] || a.numero - b.numero);
    const capacidades = normales.map((m) => ({ id: m.id, n: m.equipos.length }));
    const lista = normales.flatMap((m) => m.equipos);
    let j = 0;
    for (const m of normales) { if (m.id === dest.id) break; j += m.equipos.length; }
    j += destino.indice;
    lista.splice(lista.findIndex((e) => e.id === item.id), 1);
    lista.splice(Math.min(j, lista.length), 0, movido);
    const nuevas = new Map();
    let k = 0;
    capacidades.forEach((c) => { nuevas.set(c.id, lista.slice(k, k + c.n)); k += c.n; });
    return { ...lab, mesas: renumerarPosiciones(ordenadas.map((m) => (nuevas.has(m.id) ? { ...m, equipos: nuevas.get(m.id) } : m))) };
  }

  const sinEl = ordenadas.map((m) => ({ ...m, equipos: m.equipos.filter((x) => x.id !== item.id) }));
  const mesas = sinEl.map((m) => {
    if (m.id !== destino.mesaId) return m;
    const lista = [...m.equipos];
    const i = destino.indice == null ? lista.length : Math.max(0, Math.min(destino.indice, lista.length));
    lista.splice(i, 0, movido);
    return { ...m, equipos: lista };
  });
  return { ...lab, mesas: renumerarPosiciones(mesas) };
}

// Compara el laboratorio original con el editado y devuelve lo que hay que guardar:
//  { movimientos, orden, cambios }  (cambios = PCs, elementos y escritorios que cambiaron de lugar)
export function diferencias(original, actual) {
  const movimientos = [];
  const orden = {};
  const tocados = new Set();
  const ids = (m) => [...m.equipos].sort(porPosicion).map((e) => e.id);
  const mesaOrig = new Map();
  original.mesas.forEach((m) => ids(m).forEach((id, i) => mesaOrig.set(id, { mesa: m.id, i })));

  actual.mesas.forEach((m) => {
    const lista = ids(m);
    const antes = ids(original.mesas.find((x) => x.id === m.id) || { equipos: [] });
    if (lista.join() !== antes.join()) orden[m.id] = lista;
    lista.forEach((id, i) => {
      const o = mesaOrig.get(id);
      if (o && (o.mesa !== m.id || o.i !== i)) tocados.add(`equipo-${id}`);
      if (o && o.mesa !== m.id) movimientos.push({ tipo: 'equipo', id, mesa_id: m.id });
    });
    const mo = original.mesas.find((x) => x.id === m.id);
    if (m.lado === 'profesor' && mo && (mo.zona || null) !== (m.zona || null)) {
      movimientos.push({ tipo: 'mesa', id: m.id, zona: zonaDeMesa(m) });
      tocados.add(`mesa-${m.id}`);
    }
  });
  actual.elementos.forEach((el) => {
    const o = original.elementos.find((x) => x.id === el.id);
    if (o && (o.zona || null) !== (el.zona || null)) {
      movimientos.push({ tipo: 'elemento', id: el.id, zona: el.zona });
      tocados.add(`elemento-${el.id}`);
    }
  });
  return { movimientos, orden, cambios: tocados.size };
}
