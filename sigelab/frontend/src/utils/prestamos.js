// Ayudas compartidas por las pantallas de préstamos
export const ESTADOS_PRESTAMO = { pendiente: 'Pendiente', entregado: 'Entregado', cancelado: 'Cancelado' };
export const idCorto = (id) => `#${String(id).padStart(4, '0')}`;
export const fechaDia = (f) => new Date(f).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const hora = (f) => new Date(f).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true });
export const rangoHoras = (p) => `${hora(p.fecha_inicio)} – ${hora(new Date(p.fecha_inicio).getTime() + p.duracion_horas * 3600000)}`;
export const estadoPrestamo = (p) => (p.cancelado ? 'cancelado' : p.estado);
export const TIPOS_EQUIPO = ['Portátil', 'Equipo de escritorio'];
export const CAPACIDADES = ['Alta', 'Media', 'Baja'];
