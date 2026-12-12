const Plan = require('../models/plan');

// عرض كل الخطط في صفحة الـ memberships
exports.getMemberships = async (req, res, next) => {
  try {
    const plans = await Plan.findAll({ order: [['createdAt', 'DESC']] });
    res.render('memberships', {
      plans: plans,
      pageTitle: 'Membership Plans',
      path: '/memberships'
    });
  } catch (err) {
    console.log("Error fetching plans:", err);
    res.status(500).send("حدث خطأ في جلب الخطط");
  }
};

// فتح صفحة إضافة خطة جديدة
exports.getAddPlan = (req, res, next) => {
  res.render('edit-plan', {
    pageTitle: 'Add Plan',
    path: '/memberships',
    editing: false
  });
};

// حفظ الخطة الجديدة
exports.postAddPlan = async (req, res, next) => {
  const { title, durationMonths, price } = req.body;
  try {
    await Plan.create({
      title: title,
      durationMonths: parseInt(durationMonths) || 1,
      price: parseFloat(price) || 0
    });
    console.log("Plan created successfully!");
    res.redirect('/memberships');
  } catch (err) {
    console.log("Error creating plan:", err);
    res.redirect('/memberships');
  }
};

// فتح صفحة تعديل الخطة
exports.getEditPlan = async (req, res, next) => {
  const planId = req.params.planId;
  try {
    const plan = await Plan.findByPk(planId);
    if (!plan) {
      return res.redirect('/memberships');
    }
    res.render('edit-plan', {
      pageTitle: 'Edit Plan',
      path: '/memberships',
      editing: true,
      plan: plan
    });
  } catch (err) {
    console.log("Error fetching plan for edit:", err);
    res.redirect('/memberships');
  }
};

// حفظ تعديلات الخطة
exports.postEditPlan = async (req, res, next) => {
  const { planId, title, durationMonths, price } = req.body;
  try {
    const plan = await Plan.findByPk(planId);
    plan.title = title;
    plan.durationMonths = parseInt(durationMonths) || 1;
    plan.price = parseFloat(price) || 0;
    await plan.save();
    console.log("Plan updated successfully!");
    res.redirect('/memberships');
  } catch (err) {
    console.log("Error updating plan:", err);
    res.redirect('/memberships');
  }
};

// حذف الخطة
exports.postDeletePlan = async (req, res, next) => {
  const planId = req.body.planId;
  try {
    await Plan.destroy({ where: { id: planId } });
    console.log("Plan deleted successfully!");
    res.redirect('/memberships');
  } catch (err) {
    console.log("Error deleting plan:", err);
    res.redirect('/memberships');
  }
};