const Member = require('../models/member');

// عرض جميع الأعضاء
exports.getMembers = async (req, res, next) => {
  try {
    const members = await Member.findAll({ order: [['createdAt', 'DESC']] });
    res.render('members', {
      members: members,
      path: '/members'
    });
  } catch (err) {
    console.log("Error fetching members:", err);
    res.status(500).send("حدث خطأ في جلب الأعضاء");
  }
};

// صفحة إضافة عضو
exports.getAddMember = (req, res, next) => {
  res.render('edit-member', {
    pageTitle: 'Add Member',
    editing: false,
    path: '/add-member'
  });
};

// حفظ العضو الجديد وقص اليوم الزيادة لضمان 30 يوم صافية
exports.postAddMember = async (req, res, next) => {
  const { name, phone, age, paidAmount, remainingAmount, durationMonths, section } = req.body;
  
  const startDate = new Date();
  const endDate = new Date();

  const daysInSection = parseInt(section);

  if (!isNaN(daysInSection) && daysInSection > 0) {
    endDate.setDate(startDate.getDate() + daysInSection);
  } else {
    const months = parseInt(durationMonths) || 1;
    // خصم يوم واحد لضمان ثبات الشهر على 30 يوم بالضبط
    const totalDays = (months * 30) - 1;
    endDate.setDate(startDate.getDate() + totalDays);
  }

  try {
    await Member.create({
      name: name,
      phone: phone,
      age: parseInt(age) || null,
      paidAmount: parseFloat(paidAmount) || 0,
      remainingAmount: parseFloat(remainingAmount) || 0,
      durationMonths: parseInt(durationMonths) || null,
      section: section || '',
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    });
    console.log("Member saved successfully with fixed 30-day period!");
    res.redirect('/add-member');
  } catch (err) {
    console.log("Error saving member:", err);
    res.redirect('/add-member');
  }
};