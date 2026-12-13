const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error('SESSION_SECRET must be set in the environment.');
}
if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
  throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set in the environment.');
}

const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const cron = require('node-cron');
const { Op } = require('sequelize');

const sequelize = require('./util/database');
const Member = require('./models/member');
const Attendance = require('./models/attendance');
const Membership = require('./models/membership');

const adminRoutes = require('./routes/members');

const app = express();
const PORT = Number(process.env.PORT) || 0;
const HOST = process.env.HOST || '127.0.0.1';

// عرض أي خطأ للمستخدم بدل ما يختفي (مهم في نسخة الـ exe)
function showFatal(title, err) {
  console.log(title, err);
  try {
    const { dialog } = require('electron');
    dialog.showErrorBox(title, String((err && err.stack) || err));
  } catch (e) {
    // لو شغال كنود عادي بدون إلكترون
  }
}

// إعداد محرك القوالب EJS (مسار مطلق عشان يشتغل بعد التنصيب)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// قراءة بيانات الـ Body وجلسات الـ Session
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false
}));

// تمرير الـ Session والمسار الحالي لجميع قوالب الـ EJS
app.use((req, res, next) => {
  res.locals.isAuthenticated = req.session.isAdminLoggedIn || false;
  res.locals.path = req.path;
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// توجيه المسارات الرئيسية للآدمن والأعضاء
app.use(adminRoutes);

// الصفحة الرئيسية توجه مباشرة لصفحة تسجيل الدخول
app.get('/', (req, res) => {
  res.redirect('/admin-login');
});

// 🕒 Cron Job: فحص الاشتراكات يومياً الساعة 12:00 منتصف الليل
cron.schedule('0 0 * * *', async () => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    console.log(`[GymFlow System] Running daily subscription audit for: ${todayStr}`);

    const members = await Member.findAll();
    let expiredCount = 0;

    for (const member of members) {
      if (member.endDate && member.endDate < todayStr) {
        expiredCount++;
      }
    }

    console.log(`[GymFlow System] Audit complete. Checked ${members.length} members. Found ${expiredCount} expired subscriptions.`);
  } catch (err) {
    console.log('[GymFlow System] Cron job error:', err);
  }
});

// ربط الجداول وقاعدة البيانات ثم تشغيل السيرفر على أي بورت فاضي (0 = النظام يختار)
// "ready" بيرجع رقم البورت الفعلي لما السيرفر يجهز
const ready = async () => {
  await sequelize.sync();
  return app;
};

if (require.main === module) {
  ready()
    .then(() => {
      const server = app.listen(PORT, HOST, () => {
        const port = server.address().port;
        console.log(`🚀 GymFlow Server is running successfully on port ${port}`);
      });
      server.on('error', err => showFatal('GymFlow Server/Database error', err));
    })
    .catch(err => {
      showFatal('GymFlow Server/Database error', err);
      process.exitCode = 1;
    });
}

module.exports = { app, ready };
