const Payment = require('../models/payment');
const Member = require('../models/member');

// عرض جميع المدفوعات مع بيانات الأعضاء
exports.getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.findAll({
      include: [Member],
      order: [['date', 'DESC']]
    });
    const members = await Member.findAll();

    res.render('payments', {
      payments: payments,
      members: members,
      path: '/payments'
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("حدث خطأ في جلب المدفوعات");
  }
};

// إضافة عملية دفع جديدة
exports.postAddPayment = async (req, res, next) => {
  const { memberId, amount, status, date } = req.body;
  try {
    await Payment.create({
      memberId: memberId,
      amount: amount,
      status: status || 'PAID',
      date: date || new Date()
    });
    res.redirect('/payments');
  } catch (err) {
    console.log(err);
    res.redirect('/payments');
  }
};