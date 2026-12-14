const { Horario } = require('../models');

// Horario de atención del laboratorio (ajústalo aquí si cambia). Horas completas, formato 24 h.
const HORA_ABRE = 6;
const HORA_CIERRA = 21;
const OFFSET_COLOMBIA_H = -5;   // Colombia no tiene horario de verano

const pad = (n) => String(n).padStart(2, '0');

// Un instante (Date) -> { fecha: 'YYYY-MM-DD', hora: 0..23, minuto, dia: 1..7 (lunes..domingo) } en hora de Colombia
function aHoraColombia(date) {
  const d = new Date(new Date(date).getTime() + OFFSET_COLOMBIA_H * 3600000);
  const dow = d.getUTCDay();   // 0 = domingo
  return {
    fecha: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    hora: d.getUTCHours(),
    minuto: d.getUTCMinutes(),
    dia: dow === 0 ? 7 : dow,
  };
}

const diaDeFecha = (ymd) => {
  const dow = new Date(`${ymd}T12:00:00Z`).getUTCDay();
  return dow === 0 ? 7 : dow;
};

// Clases del laboratorio ese día (franjas "HH:MM:SS")
async function clasesDelDia(laboratorioId, dia) {
  if (dia > 6) return [];
  return Horario.findAll({ where: { laboratorio_id: laboratorioId, dia_semana: dia }, raw: true });
}

const choca = (clases, desde, hasta) => clases.find((c) => c.hora_inicio < `${pad(hasta)}:00:00` && c.hora_fin > `${pad(desde)}:00:00`);

// Horas libres de un laboratorio en una fecha. Una hora está libre si no se cruza con una clase
// del horario del sistema (y, si es hoy, si todavía no pasó).
async function horasDisponibles(laboratorioId, ymd) {
  const dia = diaDeFecha(ymd);
  if (dia > 6) return { cerrado: true, motivo: 'Los domingos no hay atención.', horas: [] };
  const clases = await clasesDelDia(laboratorioId, dia);
  const ahora = aHoraColombia(new Date());
  const horas = [];
  for (let h = HORA_ABRE; h < HORA_CIERRA; h += 1) {
    const clase = choca(clases, h, h + 1);
    const paso = ymd < ahora.fecha || (ymd === ahora.fecha && h <= ahora.hora);
    horas.push({
      hora: `${pad(h)}:00`,
      disponible: !clase && !paso,
      motivo: paso ? 'Ya pasó' : (clase ? `Clase: ${clase.asignatura}` : null),
    });
  }
  return { cerrado: false, abre: HORA_ABRE, cierra: HORA_CIERRA, horas };
}

// Valida que [inicio, inicio + horas) quede en un mismo día, dentro del horario de atención y sin clases.
// Devuelve null si está bien o un texto con el motivo.
async function validarFranja(laboratorioId, inicio, duracionHoras) {
  const i = aHoraColombia(inicio);
  if (i.dia > 6) return 'Los domingos no hay atención.';
  if (i.minuto !== 0) return 'El préstamo debe empezar en punto (por ejemplo 2:00 p. m.).';
  const fin = i.hora + duracionHoras;
  if (i.hora < HORA_ABRE || fin > HORA_CIERRA) return `Solo se presta entre las ${HORA_ABRE}:00 y las ${HORA_CIERRA}:00, y dentro del mismo día.`;
  const clase = choca(await clasesDelDia(laboratorioId, i.dia), i.hora, fin);
  if (clase) return `Ese horario se cruza con una clase del laboratorio (${clase.asignatura}). Elige otra hora.`;
  return null;
}

module.exports = { horasDisponibles, validarFranja, aHoraColombia, HORA_ABRE, HORA_CIERRA };
