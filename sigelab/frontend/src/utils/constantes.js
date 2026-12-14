export const NOMBRE_CENTRO = 'Laboratorios Multimedia';
export const DOMINIO_CORREO = '@unisimon.edu.co';

export const ROL_ETIQUETA = {
  profesor: 'Profesor',
  practicante: 'Practicante',
  coordinador: 'Coordinador',
};

const STAFF = [
  { to: '/', label: 'Generar reporte' },
  { to: '/panel', label: 'Panel de solicitudes y reportes' },
  { to: '/horario', label: 'Horario' },
  { to: '/modificar', label: 'Modificar laboratorio' },
];

// Menú de cada rol (según los diseños)
export const MENU = {
  profesor: [
    { to: '/', label: 'Generar reporte' },
    { to: '/prestamos', label: 'Préstamos' },
    { to: '/contacto', label: 'Comunicarse con personal' },
  ],
  practicante: STAFF,
  coordinador: [
    { to: '/', label: 'Generar reporte' },
    { to: '/panel', label: 'Panel de solicitudes y reportes' },
    { to: '/prestamos/nuevo', label: 'Nuevo préstamo' },
    { to: '/horario', label: 'Horario' },
    { to: '/modificar', label: 'Modificar laboratorio' },
    { to: '/credenciales', label: 'Credenciales' },
  ],
};
