const Attendance = require('../models/attendance');
const Member = require('../models/member');

// عرض صفحة الحضور وسجلات الحضور اليومية
exports.getAttendance = async (req, res, next) => {
  try {
    const attendanceList = await Attendance.findAll({
      include: [Member],
      order: [['createdAt', 'DESC']]
    });
    const members = await Member.findAll();

    res.render('attendance', {
      attendanceList: attendanceList,
      members: members,
      path: '/attendance'
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("حدث خطأ في جلب بيانات الحضور");
  }
};

// تسجيل حضور عضو جديد
exports.postAddAttendance = async (req, res, next) => {
  const { memberId, date, checkInTime } = req.body;
  try {
    await Attendance.create({
      memberId: memberId,
      date: date || new Date().toISOString().split('T')[0],
      checkInTime: checkInTime || new Date().toLocaleTimeString()
    });
    res.redirect('/attendance');
  } catch (err) {
    console.log(err);
    res.redirect('/attendance');
  }
};