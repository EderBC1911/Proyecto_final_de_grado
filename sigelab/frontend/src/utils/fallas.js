// Fallas comunes que se ofrecen al reportar. Edita estas listas para ajustarlas
// a lo que realmente ocurre en los laboratorios.

export const COMPONENTES_HW = [
  { clave: 'pantalla', etiqueta: 'Pantalla' },
  { clave: 'teclado', etiqueta: 'Teclado' },
  { clave: 'raton', etiqueta: 'Ratón' },
  { clave: 'torre', etiqueta: 'Torre' },
  { clave: 'internet', etiqueta: 'Internet' },
];

// Las opciones de hardware son daños que se pueden VER o TOCAR a simple vista
export const FALLAS_HW = {
  pantalla: ['Pantalla rota o con grietas', 'Líneas o manchas en la pantalla', 'No enciende (luz apagada)', 'Cable de video suelto o dañado', 'Base o soporte flojo o roto'],
  teclado: ['Teclas faltantes o sueltas', 'Letras de las teclas borradas', 'Teclado roto o con la carcasa partida', 'Cable del teclado dañado o suelto', 'Derrame de líquido o suciedad visible'],
  raton: ['Cable del ratón dañado o suelto', 'Rueda o botones rotos', 'Carcasa del ratón partida', 'Sin luz del sensor', 'Ratón faltante'],
  torre: ['No enciende (sin luces)', 'Botón de encendido dañado', 'Carcasa golpeada, abierta o sin tapa', 'Cables sueltos o desconectados', 'Puertos USB dañados', 'Ventilador sucio o con aspas rotas'],
  internet: ['Cable de red desconectado', 'Cable de red roto o dañado', 'Puerto de red dañado o torcido', 'Luz del puerto de red apagada', 'Cable de red faltante'],
};

// En un portátil los componentes tienen otros nombres (las claves guardadas son las mismas):
// ratón → Touchpad, torre → Componentes internos
const ETIQUETA_PORTATIL = { raton: 'Touchpad', torre: 'Componentes internos' };
export const etiquetaComponente = (clave, portatil) => (portatil && ETIQUETA_PORTATIL[clave])
  || COMPONENTES_HW.find((c) => c.clave === clave)?.etiqueta || clave;

export const FALLAS_HW_PORTATIL = {
  pantalla: ['Pantalla rota o con grietas', 'Líneas o manchas en la pantalla', 'Bisagras flojas o rotas', 'Tapa o marco golpeado'],
  teclado: ['Teclas faltantes o sueltas', 'Letras de las teclas borradas', 'Base del teclado hundida o rota', 'Derrame de líquido visible'],
  raton: ['Superficie del touchpad rayada o rota', 'Botones del touchpad hundidos', 'Touchpad levantado o despegado'],
  torre: ['Carcasa o base partida', 'Puerto de carga o USB dañado', 'Cargador o cable dañado', 'Batería hinchada (tapa levantada)', 'Rejillas de ventilación tapadas o rotas', 'Tornillos faltantes'],
  internet: ['Puerto de red dañado', 'Cable de red dañado o faltante', 'Adaptador de red USB roto o faltante'],
};
export const fallasComponente = (clave, portatil) => (portatil ? FALLAS_HW_PORTATIL : FALLAS_HW)[clave] || [];

export const FALLAS_SW = [
  'Fallo en el sistema operativo',
  'Un programa no abre o se cierra solo',
  'Programa no instalado o desactualizado',
  'Problema de licencia o activación',
  'Sin internet o la red falla (configuración, Wi-Fi, navegador)',
  'No carga la sesión de usuario',
  'Otro',
];

export const FALLAS_ELEMENTO = {
  aire_acondicionado: ['No enfría', 'Gotea agua', 'Ruido extraño', 'No enciende'],
  proyector: ['No enciende', 'Imagen borrosa o con manchas', 'Sin señal', 'Colores distorsionados'],
  cortina_sol: ['No sube ni baja', 'Rota o atascada'],
  cortina_proyector: ['No sube ni baja', 'Rota o atascada'],
  luz: ['No enciende', 'Parpadea', 'Bombillo o tubo dañado'],
};

export const PRIORIDADES = [
  { valor: 'alta', etiqueta: 'Alta', ayuda: 'debe resolverse inmediatamente o lo más rápido posible.' },
  { valor: 'media', etiqueta: 'Media', ayuda: 'debe resolverse para el día de mañana.' },
  { valor: 'baja', etiqueta: 'Baja', ayuda: 'puede esperar de 2 a 3 días.' },
];
