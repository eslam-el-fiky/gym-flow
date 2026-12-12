const Sequelize = require('sequelize');
const sequelize = require('../util/database');
const Member = require('./member');

const Attendance = sequelize.define('attendance', {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true
  },
  date: {
    type: Sequelize.STRING,
    allowNull: false
  },
  checkInTime: {
    type: Sequelize.STRING,
    allowNull: false
  }
});

// تعريف العلاقات صراحة لضمان نجاح الـ include في الـ Queries
Attendance.belongsTo(Member, { foreignKey: 'memberId', onDelete: 'CASCADE' });
Member.hasMany(Attendance, { foreignKey: 'memberId', onDelete: 'CASCADE' });

module.exports = Attendance;