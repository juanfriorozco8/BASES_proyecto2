const { DataTypes } = require('sequelize');
const sequelize = require('../db/sequelize');

const Cliente = sequelize.define('Cliente', {
  id: {
    type:          DataTypes.INTEGER,
    primaryKey:    true,
    autoIncrement: true,
  },
  nombre: {
    type:      DataTypes.STRING(150),
    allowNull: false,
  },
  apellido: {
    type:      DataTypes.STRING(150),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(150),
  },
  telefono: {
    type: DataTypes.STRING(20),
  },
  direccion: {
    type: DataTypes.TEXT,
  },
}, {
  tableName:  'clientes',
  timestamps: false,
});

module.exports = Cliente;
