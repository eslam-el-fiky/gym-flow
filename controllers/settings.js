const Member = require('../models/member');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

function getAdminCredentials() {
  dotenv.config();
  return {
    username: process.env.ADMIN_USERNAME,
    password: process.env.ADMIN_PASSWORD
  };
}

let isAdminLoggedIn = false;
let requestedPage = '/overview'; // لتخزين الصفحة التي طلبها الآدمن قبل تسجيل الدخول

exports.getAdminLogin = (req, res, next) => {
  if (isAdminLoggedIn) {
    return res.redirect(requestedPage);
  }
  res.render('admin-login', { errorMessage: null });
};

exports.postAdminLogin = (req, res, next) => {
  const { username, password } = req.body;
  const credentials = getAdminCredentials();

  if (username === credentials.username && password === credentials.password) {
    isAdminLoggedIn = true;
    const targetPage = requestedPage;
    requestedPage = '/overview'; // إعادة تعيين للقيمة الافتراضية
    return res.redirect(targetPage);
  } else {
    return res.render('admin-login', { errorMessage: 'اسم المستخدم أو كلمة المرور غير صحيحة!' });
  }
};

// إبطال الجلسة صراحة مع إعادة توجيه (لزرار Sign Out ليرجع لصفحة إضافة عضو)
exports.logoutAdmin = (req, res, next) => {
  isAdminLoggedIn = false;
  requestedPage = '/overview';
  return res.redirect('/add-member');
};

// إبطال الجلسة في الخلفية صمتاً (عند الانتقال للصفحات العادية)
exports.resetAdminSession = () => {
  isAdminLoggedIn = false;
  requestedPage = '/overview';
};

exports.requireAdmin = (req, res, next) => {
  if (!isAdminLoggedIn) {
    // حفظ الصفحة التي حاول المستخدم الوصول إليها (Overview, Payments, أو Attendance)
    requestedPage = req.originalUrl;
    return res.redirect('/admin-login');
  }
  next();
};

exports.getSettings = (req, res, next) => {
  isAdminLoggedIn = false;
  requestedPage = '/overview';
  res.render('settings', {
    pageTitle: 'Settings - GymFlow',
    path: '/settings',
    errorMessage: null,
    successMessage: null
  });
};

exports.postSettings = (req, res, next) => {
  const { adminUsername, oldPassword, newPassword } = req.body;
  const credentials = getAdminCredentials();

  if (oldPassword !== credentials.password) {
    return res.render('settings', {
      pageTitle: 'Settings - GymFlow',
      path: '/settings',
      errorMessage: 'كلمة المرور القديمة غير صحيحة!',
      successMessage: null
    });
  }

  const updatedUsername = adminUsername && adminUsername.trim() !== '' ? adminUsername : credentials.username;
  const updatedPassword = (newPassword && newPassword.trim() !== '') ? newPassword : credentials.password;

  try {
    const envPath = path.join(__dirname, '../.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }

    if (envContent.includes('ADMIN_USERNAME=')) {
      envContent = envContent.replace(/ADMIN_USERNAME=.*/g, `ADMIN_USERNAME=${updatedUsername}`);
    } else {
      envContent += `\nADMIN_USERNAME=${updatedUsername}`;
    }

    if (envContent.includes('ADMIN_PASSWORD=')) {
      envContent = envContent.replace(/ADMIN_PASSWORD=.*/g, `ADMIN_PASSWORD=${updatedPassword}`);
    } else {
      envContent += `\nADMIN_PASSWORD=${updatedPassword}`;
    }

    fs.writeFileSync(envPath, envContent.trim() + '\n');
    dotenv.config();
  } catch (err) {
    console.log("Error updating .env file:", err);
  }

  return res.render('settings', {
    pageTitle: 'Settings - GymFlow',
    path: '/settings',
    errorMessage: null,
    successMessage: 'تم تحديث بيانات اليوزر وكلمة المرور بنجاح!'
  });
};

exports.getOverview = async (req, res, next) => {
  try {
    const allMembers = await Member.findAll({ order: [['createdAt', 'DESC']] });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let activeMembersList = [];
    let expiredMembersList = [];

    allMembers.forEach(member => {
      const memberObj = member.get({ plain: true });
      const endDate = new Date(memberObj.endDate);
      endDate.setHours(0, 0, 0, 0);

      const diffTime = endDate - today;
      const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      memberObj.daysLeft = daysLeft;

      if (daysLeft >= 0) {
        memberObj.status = 'Active';
        activeMembersList.push(memberObj);
      } else {
        memberObj.status = 'Expired';
        expiredMembersList.push(memberObj);
      }
    });

    activeMembersList.sort((a, b) => a.daysLeft - b.daysLeft);
    expiredMembersList.sort((a, b) => a.daysLeft - b.daysLeft);

    res.render('overview', {
      pageTitle: 'Overview - Admin Panel',
      path: '/overview',
      totalMembers: allMembers.length,
      activeMembers: activeMembersList.length,
      expiredMembers: expiredMembersList.length,
      activeList: activeMembersList,
      expiredList: expiredMembersList
    });
  } catch (err) {
    console.log("Error fetching overview data:", err);
    res.status(500).send("حدث خطأ في تحميل صفحة Overview");
  }
};