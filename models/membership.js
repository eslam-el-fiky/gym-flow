const Sequelize = require('sequelize');
const sequelize = require('../util/database');

const Membership = sequelize.define('membership', {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  price: {
    type: Sequelize.FLOAT,
    allowNull: false
  },
  durationDays: {
    type: Sequelize.INTEGER,
    allowNull: false
  }
});

module.exports = Membership;