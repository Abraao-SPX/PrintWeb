const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');

const PdfHistory = sequelize.define('PdfHistory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  htmlContent: {
    type: DataTypes.TEXT('medium'), // Para suportar código HTML grande das fichas
    allowNull: false
  }
});

// Configura os relacionamentos
User.hasMany(PdfHistory, { foreignKey: 'userId', as: 'pdfs', onDelete: 'CASCADE' });
PdfHistory.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = PdfHistory;
