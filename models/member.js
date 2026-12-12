const Sequelize = require('sequelize');
const sequelize = require('../util/database');

const Member = sequelize.define('member', {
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
  phone: {
    type: Sequelize.STRING,
    allowNull: true
  },
  age: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  paidAmount: {
    type: Sequelize.FLOAT,
    allowNull: false,
    defaultValue: 0
  },
  remainingAmount: {
    type: Sequelize.FLOAT,
    allowNull: false,
    defaultValue: 0
  },
  durationMonths: {
    type: Sequelize.INTEGER,
    allowNull: true
  },
  section: {
    type: Sequelize.STRING,
    allowNull: true
  },
  startDate: {
    type: Sequelize.STRING,
    allowNull: false
  },
  endDate: {
    type: Sequelize.STRING,
    allowNull: false
  }
});

module.exports = Member;