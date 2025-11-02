// اسکریپت برای پیدا کردن کاربران ادمین
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/premufy';

const userSchema = new mongoose.Schema({
  name: String,
  phone: String,
  role: String,
  points: Number,
  level: String,
  kycStatus: String,
}, { collection: 'users' });

const User = mongoose.model('User', userSchema);

async function getAdmins() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ متصل به MongoDB شد\n');

    const admins = await User.find({ role: 'admin' }).select('name phone role _id').lean();

    if (admins.length === 0) {
      console.log('❌ کاربر ادمینی پیدا نشد');
    } else {
      console.log(`✅ ${admins.length} کاربر ادمین پیدا شد:\n`);
      admins.forEach((admin, index) => {
        console.log(`${index + 1}. نام: ${admin.name}`);
        console.log(`   شماره موبایل: ${admin.phone}`);
        console.log(`   ID: ${admin._id}`);
        console.log('');
      });
    }

    // همچنین همه کاربران را نمایش بده
    const allUsers = await User.find().select('name phone role').lean();
    console.log(`\n📊 کل کاربران (${allUsers.length}):`);
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} - ${user.phone} (${user.role})`);
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ خطا:', error.message);
    process.exit(1);
  }
}

getAdmins();

