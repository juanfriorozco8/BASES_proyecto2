const { DataTypes } = require('sequelize');
const sequelize = require('../db/sequelize');

const Categoria = sequelize.define('Categoria', {
  id: {
    type:          DataTypes.INTEGER,
    primaryKey:    true,
    autoIncrement: true,
  },
  nombre: {
    type:      DataTypes.STRING(100),
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
  },
}, {
  tableName:  'categorias',
  timestamps: false,
});

module.exports = Categoria;
