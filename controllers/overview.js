const Member = require('../models/member');
const { Op } = require('sequelize');

exports.getOverview = async (req, res, next) => {
  try {
    // جلب جميع الأعضاء من قاعدة البيانات
    const members = await Member.findAll();
    const today = new Date();

    // حساب الأيام المتبقية لكل عضو وترتيبهم تنازلياً/تصاعدياً حسب الأقرب انتهاءً
    const processedMembers = members.map(member => {
      let remainingDays = 0;
      let statusText = 'Active';

      if (member.endDate) {
        const endDate = new Date(member.endDate);
        const diffTime = endDate - today;
        remainingDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (remainingDays < 0) {
          statusText = 'Expired';
        } else if (remainingDays <= 5) {
          statusText = 'Expiring Soon';
        }
      }

      return {
        ...member.toJSON(),
        remainingDays: remainingDays,
        statusText: statusText
      };
    });

    // الترتيب: الأعضاء الذين انتهت اشتراكاتهم أو اقتربت بشدة تكون في المقدمة
    processedMembers.sort((a, b) => a.remainingDays - b.remainingDays);

    // حساب الإحصائيات العامة للـ Overview
    const totalMembers = members.length;
    const expiredCount = processedMembers.filter(m => m.remainingDays < 0).length;
    const activeCount = totalMembers - expiredCount;

    res.render('overview', {
      pageTitle: 'Overview - GymFlow',
      path: '/overview',
      members: processedMembers,
      totalMembers,
      activeCount,
      expiredCount
    });

  } catch (err) {
    console.log("Error loading overview:", err);
    res.status(500).send("حدث خطأ في تحميل لوحة القيادة");
  }
};