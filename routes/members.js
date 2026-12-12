const express = require('express');
const router = express.Router();
const membersController = require('../controllers/members');
const membershipsController = require('../controllers/memberships');
const settingsController = require('../controllers/settings');
const Member = require('../models/member');
const Attendance = require('../models/attendance');

// صفحات الأعضاء (تُبطل جلسة الآدمن صمتاً عند زيارتها لتأمين الخروج)
router.get('/add-member', (req, res, next) => {
  settingsController.resetAdminSession();
  next();
}, membersController.getAddMember);

router.post('/add-member', membersController.postAddMember);

router.get('/members', (req, res, next) => {
  settingsController.resetAdminSession();
  next();
}, membersController.getMembers);

// صفحات خطط الاشتراكات
router.get('/memberships', (req, res, next) => {
  settingsController.resetAdminSession();
  next();
}, membershipsController.getMemberships);

router.get('/add-plan', membershipsController.getAddPlan);
router.post('/add-plan', membershipsController.postAddPlan);
router.get('/edit-plan/:planId', membershipsController.getEditPlan);
router.post('/edit-plan', membershipsController.postEditPlan);
router.post('/delete-plan', membershipsController.postDeletePlan);

// صفحة الإعدادات
router.get('/settings', settingsController.getSettings);
router.post('/settings', settingsController.postSettings);

// مسارات تسجيل الدخول والخروج للآدمن
router.get('/admin-login', settingsController.getAdminLogin);
router.post('/admin-login', settingsController.postAdminLogin);
router.get('/admin-logout', settingsController.logoutAdmin);

// مسارات الآدمن المحمية (Overview)
router.get('/overview', settingsController.requireAdmin, settingsController.getOverview);

// ==========================================
// مسارات تعديل وتجديد اشتراك الأعضاء
// ==========================================

// 1. عرض صفحة تعديل بيانات العضو
router.get('/edit-member/:id', settingsController.requireAdmin, async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.id);
    if (!member) return res.redirect('/overview');
    res.render('edit-member', { title: 'Edit Member', member });
  } catch (err) {
    console.log("Error loading edit member page:", err);
    res.redirect('/overview');
  }
});

// 2. حفظ التعديلات على بيانات العضو
router.post('/edit-member', settingsController.requireAdmin, async (req, res) => {
  try {
    const { memberId, name, phone, endDate, paidAmount, remainingAmount } = req.body;
    const member = await Member.findByPk(memberId);
    
    if (member) {
      member.name = name;
      member.phone = phone;
      member.endDate = endDate;
      if (paidAmount !== undefined) member.paidAmount = paidAmount;
      if (remainingAmount !== undefined) member.remainingAmount = remainingAmount;
      await member.save();
    }
    res.redirect('/overview');
  } catch (err) {
    console.log("Error updating member:", err);
    res.status(500).send('حدث خطأ أثناء حفظ التعديلات');
  }
});

// 3. عرض صفحة تجديد الاشتراك للعضو
router.get('/renew-member/:id', settingsController.requireAdmin, async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.id);
    if (!member) return res.redirect('/overview');
    res.render('renew-member', { title: 'Renew Subscription', member });
  } catch (err) {
    console.log("Error loading renew page:", err);
    res.redirect('/overview');
  }
});

// 4. حفظ تجديد الاشتراك (بناءً على عدد الشهور وبدون أخطاء تذكير الـ null)
router.post('/renew-member', settingsController.requireAdmin, async (req, res) => {
  try {
    const { memberId, durationMonths, paidAmount, remainingAmount } = req.body;
    const member = await Member.findByPk(memberId);
    
    if (member) {
      const today = new Date();
      let baseDate = new Date();
      
      if (member.endDate && new Date(member.endDate) > today) {
        baseDate = new Date(member.endDate);
      }

      const startDateStr = today.toISOString().split('T')[0];
      
      const monthsToAdd = parseInt(durationMonths) || 1;
      baseDate.setMonth(baseDate.getMonth() + monthsToAdd);
      const endDateStr = baseDate.toISOString().split('T')[0];

      member.startDate = startDateStr;
      member.endDate = endDateStr;
      member.paidAmount = paidAmount !== undefined ? paidAmount : member.paidAmount;
      member.remainingAmount = remainingAmount !== undefined ? remainingAmount : 0;
      
      await member.save();
    }
    res.redirect('/overview');
  } catch (err) {
    console.log("Error renewing member subscription:", err);
    res.status(500).send('حدث خطأ أثناء تجديد الاشتراك');
  }
});

// ==========================================
// مسار اسكان الحضور الحقيقي
// ==========================================
router.post('/api/scan', async (req, res) => {
  try {
    const memberId = req.body.memberId || (req.body.member ? req.body.member.id : null);

    if (!memberId) {
      return res.status(400).json({ success: false, message: 'لم يتم استلام كود العضو (memberId)!' });
    }

    const member = await Member.findByPk(memberId);

    if (!member) {
      return res.status(404).json({ success: false, message: 'العضو غير موجود أو الكود غير صحيح!' });
    }

    const todayStr = new Date().toISOString().split('T')[0];

    const existingAttendance = await Attendance.findOne({
      where: {
        memberId: member.id,
        date: todayStr
      }
    });

    if (existingAttendance) {
      return res.json({
        success: false,
        message: 'تم تسجيل حضور هذا العضو مسبقاً اليوم!',
        member: {
          id: member.id,
          name: member.name,
          phone: member.phone || 'N/A',
          endDate: member.endDate || 'N/A'
        }
      });
    }

    const timeStr = new Date().toLocaleTimeString();

    await Attendance.create({
      memberId: member.id,
      date: todayStr,
      checkInTime: timeStr
    });

    const endDate = new Date(member.endDate);
    const today = new Date();
    const diffTime = endDate - today;
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    res.json({ 
      success: true, 
      message: 'تم تسجيل حضور العضو بنجاح', 
      member: {
        id: member.id,
        name: member.name,
        phone: member.phone || 'N/A',
        endDate: member.endDate || 'N/A',
        paidAmount: member.paidAmount || 0,
        daysLeft: daysLeft
      }
    });
  } catch (err) {
    console.log("Scan error:", err);
    res.status(500).json({ success: false, message: 'حدث خطأ في النظام أثناء تسجيل الحضور' });
  }
});

// مسارات الآدمن المحمية (Payments)
router.get('/payments', settingsController.requireAdmin, async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;
    
    if (!fromDate || !toDate) {
      return res.render('payments', {
        path: '/payments',
        filteredMembers: [],
        totalRevenue: 0,
        fromDate: '',
        toDate: ''
      });
    }

    const allMembers = await Member.findAll({ order: [['startDate', 'DESC']] });
    let filteredMembers = [];
    let totalRevenue = 0;

    const start = new Date(fromDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(toDate);
    end.setHours(23, 59, 59, 999);

    filteredMembers = allMembers.filter(member => {
      const memberDate = new Date(member.startDate);
      return memberDate >= start && memberDate <= end;
    });

    filteredMembers.forEach(member => {
      totalRevenue += parseFloat(member.paidAmount) || 0;
    });

    res.render('payments', {
      path: '/payments',
      filteredMembers: filteredMembers,
      totalRevenue: totalRevenue,
      fromDate: fromDate,
      toDate: toDate
    });
  } catch (err) {
    console.log("Error fetching payments data:", err);
    res.render('payments', {
      path: '/payments',
      filteredMembers: [],
      totalRevenue: 0,
      fromDate: '',
      toDate: ''
    });
  }
});

// مسارات الآدمن المحمية (Attendance)
router.get('/attendance', settingsController.requireAdmin, async (req, res) => {
  try {
    const { searchDate } = req.query;

    if (!searchDate) {
      return res.render('attendance', {
        path: '/attendance',
        attendanceList: [],
        newMembersList: [],
        searchDate: ''
      });
    }

    const attendanceLogs = await Attendance.findAll({
      where: { date: searchDate },
      include: [
        {
          model: Member,
          required: false
        }
      ],
      order: [['id', 'DESC']]
    });

    const attendanceList = attendanceLogs.map(log => {
      const memberData = log.Member || log.member || {};
      
      let daysLeft = 'N/A';
      if (memberData.endDate) {
        const endD = new Date(memberData.endDate);
        const nowD = new Date();
        daysLeft = Math.ceil((endD - nowD) / (1000 * 60 * 60 * 24));
      }

      return {
        id: memberData.id || log.memberId || 'N/A',
        name: memberData.name || 'عضو غير متوفر',
        phone: memberData.phone || 'N/A',
        endDate: memberData.endDate || 'N/A',
        daysLeft: daysLeft,
        startDate: log.checkInTime || 'N/A'
      };
    });

    const allMembers = await Member.findAll({ order: [['id', 'DESC']] });
    const newMembersList = allMembers.filter(member => {
      return member.startDate === searchDate;
    });

    res.render('attendance', {
      path: '/attendance',
      attendanceList: attendanceList,
      newMembersList: newMembersList,
      searchDate: searchDate
    });
  } catch (err) {
    console.log("Error fetching attendance data:", err);
    res.render('attendance', {
      path: '/attendance',
      attendanceList: [],
      newMembersList: [],
      searchDate: ''
    });
  }
});

// توجيه الصفحة الرئيسية مباشرة إلى صفحة إضافة الأعضاء بدون قيود الباسورد
router.get('/', (req, res) => {
  res.redirect('/add-member');
});

module.exports = router;