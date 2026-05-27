const { DataTypes } = require('sequelize');
const sequelize = require('../db/sequelize');

const Proveedor = sequelize.define('Proveedor', {
  id: {
    type:          DataTypes.INTEGER,
    primaryKey:    true,
    autoIncrement: true,
  },
  nombre: {
    type:      DataTypes.STRING(150),
    allowNull: false,
  },
  telefono: {
    type: DataTypes.STRING(20),
  },
  email: {
    type: DataTypes.STRING(150),
  },
  direccion: {
    type: DataTypes.TEXT,
  },
}, {
  tableName:  'proveedores',
  timestamps: false,
});

module.exports = Proveedor;
