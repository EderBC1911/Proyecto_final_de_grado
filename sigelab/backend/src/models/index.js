const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ESTADO_FISICO = ['operativo', 'con_fallas', 'fuera_de_servicio'];

const estado = () => ({
  type: DataTypes.ENUM(...ESTADO_FISICO),
  allowNull: false,
  defaultValue: 'operativo',
});

// Opciones según las columnas de tiempo que tenga cada tabla
const conAmbas = { freezeTableName: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' };
const soloCreated = { freezeTableName: true, timestamps: true, createdAt: 'created_at', updatedAt: false };
const sinTiempo = { freezeTableName: true, timestamps: false };

// ---------------------------------------------------------------------
// MODELOS
// ---------------------------------------------------------------------
const Usuario = sequelize.define('Usuario', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nombre: { type: DataTypes.STRING(120), allowNull: false },
  correo: { type: DataTypes.STRING(150), allowNull: false, unique: true, validate: { isEmail: true } },
  telefono: DataTypes.STRING(20),
  rol: { type: DataTypes.ENUM('profesor', 'practicante', 'coordinador'), allowNull: false },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  jornada: DataTypes.ENUM('manana_tarde', 'tarde_noche', 'todo_dia'),
  entrada_lv: DataTypes.TIME,      // lunes a viernes
  salida_lv: DataTypes.TIME,
  entrada_sab: DataTypes.TIME,     // sábados
  salida_sab: DataTypes.TIME,
}, {
  ...conAmbas,
  tableName: 'usuarios',
  // Por seguridad, el hash nunca sale en las consultas normales
  defaultScope: { attributes: { exclude: ['password_hash'] } },
  scopes: { conPassword: {} },
});

const Laboratorio = sequelize.define('Laboratorio', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nombre: { type: DataTypes.STRING(80), allowNull: false, unique: true },
  piso: DataTypes.TINYINT.UNSIGNED,
  sede: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Sede 3' },
  tipo_equipos: { type: DataTypes.ENUM('fijos', 'portatiles'), allowNull: false, defaultValue: 'fijos' },
  descripcion: DataTypes.STRING(255),
  estado_general: { type: DataTypes.ENUM('habilitado', 'no_habilitado', 'limpieza', 'mantenimiento'), allowNull: false, defaultValue: 'habilitado' },
}, { ...soloCreated, tableName: 'laboratorios' });

const Mesa = sequelize.define('Mesa', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  laboratorio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  lado: { type: DataTypes.ENUM('izquierda', 'derecha', 'profesor', 'portatiles'), allowNull: false, defaultValue: 'izquierda' },
  numero: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  zona: DataTypes.ENUM('arriba_izquierda', 'arriba_centro', 'arriba_derecha', 'centro',
    'abajo_izquierda', 'abajo_centro', 'abajo_derecha'),
}, { ...sinTiempo, tableName: 'mesas' });

const Equipo = sequelize.define('Equipo', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nombre: { type: DataTypes.STRING(80), allowNull: false },
  etiqueta: DataTypes.STRING(40),
  codigo_unisb: { type: DataTypes.STRING(40), allowNull: false, unique: true },
  mac_address: { type: DataTypes.STRING(17), unique: true },
  fecha_instalacion: DataTypes.DATEONLY,
  mesa_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  posicion: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false, defaultValue: 1 },
  marca: DataTypes.STRING(60),
  sistema_operativo: DataTypes.STRING(60),
  procesador: DataTypes.STRING(80),
  ram: DataTypes.STRING(30),
  grafica: DataTypes.STRING(80),
  disco: DataTypes.STRING(60),
  tipo: DataTypes.STRING(40),
  capacidad: DataTypes.STRING(40),
  estado_general: estado(),
  estado_pantalla: estado(),
  estado_raton: estado(),
  estado_teclado: estado(),
  estado_pc: estado(),
  estado_internet: estado(),
}, { ...conAmbas, tableName: 'equipos' });

const ProgramaInstalado = sequelize.define('ProgramaInstalado', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  equipo_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  version: DataTypes.STRING(40),
}, { ...sinTiempo, tableName: 'programas_instalados' });

const EquipoCuenta = sequelize.define('EquipoCuenta', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  equipo_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  nombre: { type: DataTypes.STRING(80), allowNull: false },
}, { ...sinTiempo, tableName: 'equipo_cuentas' });

const ElementoLaboratorio = sequelize.define('ElementoLaboratorio', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  nombre: { type: DataTypes.STRING(80), allowNull: false },
  codigo_unisb: { type: DataTypes.STRING(40), allowNull: false, unique: true },
  tipo: {
    type: DataTypes.ENUM('aire_acondicionado', 'proyector', 'luz', 'cortina_sol', 'cortina_proyector'),
    allowNull: false,
  },
  fecha_instalacion: DataTypes.DATEONLY,
  laboratorio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  zona: DataTypes.ENUM('arriba_izquierda', 'arriba_centro', 'arriba_derecha', 'centro',
    'abajo_izquierda', 'abajo_centro', 'abajo_derecha'),
  marca: DataTypes.STRING(60),
  descripcion_corta: DataTypes.STRING(255),
  estado_general: estado(),
}, { ...conAmbas, tableName: 'elementos_laboratorio' });

const Reporte = sequelize.define('Reporte', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  autor_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  categoria: { type: DataTypes.ENUM('software', 'hardware'), allowNull: false },
  prioridad: { type: DataTypes.ENUM('alta', 'media', 'baja'), allowNull: false, defaultValue: 'media' },
  equipo_id: DataTypes.INTEGER.UNSIGNED,
  elemento_id: DataTypes.INTEGER.UNSIGNED,
  descripcion: { type: DataTypes.TEXT, allowNull: false },
  detalle: DataTypes.JSON,
  estado: { type: DataTypes.ENUM('sin_atender', 'en_proceso', 'atendido'), allowNull: false, defaultValue: 'sin_atender' },
  atendido_por: DataTypes.INTEGER.UNSIGNED,
  atendido_at: DataTypes.DATE,
  respuesta: DataTypes.STRING(500),
  respondido_por: DataTypes.INTEGER.UNSIGNED,
  respondido_at: DataTypes.DATE,
}, {
  ...conAmbas,
  tableName: 'reportes',
  validate: {
    unSoloObjetivo() {
      if (!!this.equipo_id === !!this.elemento_id) {
        throw new Error('El reporte debe apuntar a un equipo o a un elemento de laboratorio (solo uno)');
      }
    },
  },
});

const Observacion = sequelize.define('Observacion', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  autor_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  laboratorio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  texto: { type: DataTypes.STRING(300), allowNull: false },
  respuesta: DataTypes.STRING(300),
  respondido_por: DataTypes.INTEGER.UNSIGNED,
  respondido_at: DataTypes.DATE,
}, { ...soloCreated, tableName: 'observaciones' });

const Prestamo = sequelize.define('Prestamo', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  profesor_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  laboratorio_id: DataTypes.INTEGER.UNSIGNED,
  equipo_id: DataTypes.INTEGER.UNSIGNED,
  tipo_equipo: DataTypes.STRING(80),
  lugar: DataTypes.STRING(120),
  codigo_asignatura: DataTypes.STRING(30),
  fecha_inicio: { type: DataTypes.DATE, allowNull: false },
  duracion_horas: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, validate: { min: 1 } },
  estado: { type: DataTypes.ENUM('pendiente', 'entregado'), allowNull: false, defaultValue: 'pendiente' },
  cancelado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  contacto_nombre: { type: DataTypes.STRING(120), allowNull: false },
  contacto_telefono: DataTypes.STRING(20),
  contacto_correo: DataTypes.STRING(150),
  gestionado_por: DataTypes.INTEGER.UNSIGNED,
}, {
  ...conAmbas,
  tableName: 'prestamos',
  validate: {
    tieneObjetivo() {
      if (!this.laboratorio_id && !this.equipo_id) {
        throw new Error('El préstamo debe indicar un laboratorio o un equipo');
      }
    },
  },
});

const Horario = sequelize.define('Horario', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  laboratorio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  dia_semana: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, validate: { min: 1, max: 6 } },
  hora_inicio: { type: DataTypes.TIME, allowNull: false },
  hora_fin: { type: DataTypes.TIME, allowNull: false },
  codigo: DataTypes.STRING(20),
  asignatura: { type: DataTypes.STRING(120), allowNull: false },
  docente: DataTypes.STRING(120),
  grupo: DataTypes.STRING(30),
}, { ...sinTiempo, tableName: 'horarios' });

// Datos de ubicación de la oficina de los administradores (una sola fila, id = 1)
const Oficina = sequelize.define('Oficina', {
  id: { type: DataTypes.TINYINT.UNSIGNED, primaryKey: true, defaultValue: 1 },
  sede: DataTypes.STRING(60),
  puerta: DataTypes.STRING(80),
  bloque: DataTypes.STRING(80),
  piso: DataTypes.STRING(40),
  direccion: DataTypes.STRING(200),
}, { ...sinTiempo, tableName: 'oficina' });

const SolicitudApertura = sequelize.define('SolicitudApertura', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  profesor_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  laboratorio_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  estado: { type: DataTypes.ENUM('pendiente', 'atendida', 'cancelada'), allowNull: false, defaultValue: 'pendiente' },
  atendida_por: DataTypes.INTEGER.UNSIGNED,
  atendida_at: DataTypes.DATE,
}, { ...soloCreated, tableName: 'solicitudes_apertura' });

// ---------------------------------------------------------------------
// RELACIONES
// ---------------------------------------------------------------------
Laboratorio.hasMany(Mesa, { foreignKey: 'laboratorio_id', as: 'mesas', onDelete: 'CASCADE' });
Mesa.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });

Mesa.hasMany(Equipo, { foreignKey: 'mesa_id', as: 'equipos' });
Equipo.belongsTo(Mesa, { foreignKey: 'mesa_id', as: 'mesa' });

Equipo.hasMany(ProgramaInstalado, { foreignKey: 'equipo_id', as: 'programas', onDelete: 'CASCADE' });
ProgramaInstalado.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
Equipo.hasMany(EquipoCuenta, { foreignKey: 'equipo_id', as: 'cuentas', onDelete: 'CASCADE' });
EquipoCuenta.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });

Equipo.belongsToMany(Usuario, {
  through: { model: 'equipo_usuarios', timestamps: false },
  foreignKey: 'equipo_id', otherKey: 'usuario_id', as: 'usuarios',
});
Usuario.belongsToMany(Equipo, {
  through: { model: 'equipo_usuarios', timestamps: false },
  foreignKey: 'usuario_id', otherKey: 'equipo_id', as: 'equipos',
});

Laboratorio.hasMany(ElementoLaboratorio, { foreignKey: 'laboratorio_id', as: 'elementos' });
ElementoLaboratorio.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });

Reporte.belongsTo(Usuario, { foreignKey: 'autor_id', as: 'autor' });
Reporte.belongsTo(Usuario, { foreignKey: 'atendido_por', as: 'atendidoPor' });
Reporte.belongsTo(Usuario, { foreignKey: 'respondido_por', as: 'respondidoPor' });
Reporte.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
Reporte.belongsTo(ElementoLaboratorio, { foreignKey: 'elemento_id', as: 'elemento' });
Equipo.hasMany(Reporte, { foreignKey: 'equipo_id', as: 'reportes' });
ElementoLaboratorio.hasMany(Reporte, { foreignKey: 'elemento_id', as: 'reportes' });

Observacion.belongsTo(Usuario, { foreignKey: 'autor_id', as: 'autor' });
Observacion.belongsTo(Usuario, { foreignKey: 'respondido_por', as: 'respondidoPor' });
Observacion.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });

Prestamo.belongsTo(Usuario, { foreignKey: 'profesor_id', as: 'profesor' });
Prestamo.belongsTo(Usuario, { foreignKey: 'gestionado_por', as: 'gestionadoPor' });
Prestamo.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });
Prestamo.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });

Laboratorio.hasMany(Horario, { foreignKey: 'laboratorio_id', as: 'horarios', onDelete: 'CASCADE' });
Horario.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });

SolicitudApertura.belongsTo(Usuario, { foreignKey: 'profesor_id', as: 'profesor' });
SolicitudApertura.belongsTo(Usuario, { foreignKey: 'atendida_por', as: 'atendidaPor' });
SolicitudApertura.belongsTo(Laboratorio, { foreignKey: 'laboratorio_id', as: 'laboratorio' });

module.exports = {
  sequelize, ESTADO_FISICO,
  Usuario, Laboratorio, Mesa, Equipo, ProgramaInstalado, EquipoCuenta,
  ElementoLaboratorio, Reporte, Observacion, Prestamo, Horario, SolicitudApertura, Oficina,
};
