const Sequelize = require('sequelize');
const sequelize = require('../util/database'); // حسب مسار قاعدة البيانات عندك

const AttendanceLog = sequelize.define('attendanceLog', {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true
  },
  memberId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  memberName: {
    type: Sequelize.STRING,
    allowNull: false
  },
  memberPhone: {
    type: Sequelize.STRING,
    allowNull: true
  },
  scanTime: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.NOW
  }
});

module.exports = AttendanceLog;