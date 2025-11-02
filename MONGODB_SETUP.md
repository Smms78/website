# راهنمای نصب و اجرای MongoDB روی macOS

## روش 1: نصب با Homebrew (پیشنهادی)

### نصب MongoDB Community Edition:
```bash
brew tap mongodb/brew
brew install mongodb-community
```

### اجرای MongoDB به عنوان سرویس:
```bash
brew services start mongodb-community
```

### توقف MongoDB:
```bash
brew services stop mongodb-community
```

### بررسی وضعیت MongoDB:
```bash
brew services list | grep mongodb
```

---

## روش 2: اجرای دستی MongoDB (بدون سرویس)

### اجرا در ترمینال:
```bash
mongod --config /opt/homebrew/etc/mongod.conf
```

---

## روش 3: استفاده از MongoDB Atlas (کلود - رایگان)

اگر نمی‌خواهید MongoDB را محلی نصب کنید، می‌توانید از MongoDB Atlas استفاده کنید:

1. به https://www.mongodb.com/cloud/atlas بروید
2. حساب رایگان بسازید
3. یک Cluster ایجاد کنید
4. Connection String را بگیرید
5. در `.env.local` قرار دهید:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/premufy
```

---

## بررسی اینکه MongoDB در حال اجرا است:

### 1. چک کردن پورت 27017:
```bash
lsof -i :27017
```

### 2. چک کردن پروسس:
```bash
ps aux | grep mongod | grep -v grep
```

### 3. اتصال تستی با MongoDB Shell:
```bash
mongosh
```

یا اگر mongosh نصب نیست:
```bash
mongo
```

### 4. تست اتصال از Node.js:
```bash
node -e "const mongoose = require('mongoose'); mongoose.connect('mongodb://localhost:27017/premufy').then(() => console.log('Connected!')).catch(e => console.log('Error:', e.message))"
```

---

## ایجاد دیتابیس اولیه:

پس از اجرای MongoDB، دیتابیس به صورت خودکار هنگام اولین اتصال ایجاد می‌شود.

برای اطمینان، می‌توانید با mongosh متصل شوید:
```bash
mongosh
use premufy
db.stats()
```

---

## عیب‌یابی:

### اگر پورت 27017 در حال استفاده است:
```bash
# پیدا کردن پروسس
lsof -i :27017
# توقف آن (اگر MongoDB نیست)
kill -9 <PID>
```

### اگر خطای permission دارید:
```bash
# اطمینان حاصل کنید که پوشه data/db وجود دارد
sudo mkdir -p /data/db
sudo chown -R $(whoami) /data/db
```

---

## نکات مهم:

1. **پیش‌فرض پورت**: MongoDB روی پورت `27017` اجرا می‌شود
2. **مسیر دیتابیس**: معمولاً `/data/db` است
3. **فایل کانفیگ**: `/opt/homebrew/etc/mongod.conf` (با Homebrew)
4. **لاگ‌ها**: معمولاً در `/opt/homebrew/var/log/mongodb/` هستند

---

## برای پروژه Premufy:

در فایل `.env.local` خود:
```
MONGODB_URI=mongodb://localhost:27017/premufy
```

یا اگر از Atlas استفاده می‌کنید:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/premufy
```

