# راهنمای نصب MongoDB از فایل tar.gz روی macOS

## مراحل نصب

### 1. پیدا کردن فایل دانلود شده

فایل معمولاً در پوشه `Downloads` است. نام آن شبیه این است:
- `mongodb-macos-x86_64-7.0.x.tgz`
- `mongodb-macos-arm64-7.0.x.tgz` (برای Mac با M1/M2/M3)

### 2. استخراج فایل

```bash
# برو به پوشه Downloads
cd ~/Downloads

# استخراج فایل tar.gz
tar -xzf mongodb-macos-*.tgz

# یا اگر نام دقیق فایل را می‌دانی:
# tar -xzf mongodb-macos-x86_64-7.0.11.tgz
```

### 3. انتقال به مسیر مناسب

```bash
# ایجاد پوشه برای MongoDB
sudo mkdir -p /usr/local/mongodb

# انتقال محتویات استخراج شده به مسیر جدید
sudo mv mongodb-macos-*/* /usr/local/mongodb/

# یا اگر می‌خواهی در مسیر دیگری نگه داری (مثلاً opt):
# sudo mkdir -p /opt/mongodb
# sudo mv mongodb-macos-*/* /opt/mongodb/
```

### 4. ایجاد پوشه داده (Data Directory)

```bash
# ایجاد پوشه برای ذخیره داده‌ها
sudo mkdir -p /data/db

# تغییر مالکیت به کاربر فعلی
sudo chown -R $(whoami) /data/db

# یا اگر می‌خواهی در مسیر دیگری باشد:
# mkdir -p ~/mongodb-data
```

### 5. اضافه کردن به PATH (اختیاری اما پیشنهادی)

افزودن به `.zshrc` یا `.bash_profile`:

```bash
# باز کردن فایل zshrc
nano ~/.zshrc

# اضافه کردن این خط:
export PATH="/usr/local/mongodb/bin:$PATH"

# ذخیره و خروج (Ctrl+X, Y, Enter)

# بارگذاری مجدد تنظیمات
source ~/.zshrc
```

### 6. اجرای MongoDB

#### روش 1: اجرای مستقیم (برای تست)

```bash
# با مسیر کامل
/usr/local/mongodb/bin/mongod --dbpath /data/db

# یا اگر PATH را اضافه کردی:
mongod --dbpath /data/db
```

#### روش 2: اجرا به عنوان Background Process

```bash
# اجرا در پس‌زمینه
mongod --dbpath /data/db --fork --logpath /usr/local/mongodb/logs/mongod.log

# یا
/usr/local/mongodb/bin/mongod --dbpath /data/db --fork --logpath ~/mongodb-logs/mongod.log
```

#### روش 3: ایجاد Launch Agent (اجرای خودکار)

ایجاد فایل `~/Library/LaunchAgents/org.mongodb.mongod.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>org.mongodb.mongod</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/mongodb/bin/mongod</string>
        <string>--dbpath</string>
        <string>/data/db</string>
        <string>--logpath</string>
        <string>/usr/local/mongodb/logs/mongod.log</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardErrorPath</key>
    <string>/usr/local/mongodb/logs/mongod.error.log</string>
</dict>
</plist>
```

سپس:
```bash
# ایجاد پوشه لاگ
sudo mkdir -p /usr/local/mongodb/logs
sudo chown -R $(whoami) /usr/local/mongodb/logs

# بارگذاری Launch Agent
launchctl load ~/Library/LaunchAgents/org.mongodb.mongod.plist

# شروع سرویس
launchctl start org.mongodb.mongod

# چک کردن وضعیت
launchctl list | grep mongod
```

### 7. تست اتصال

```bash
# با mongosh (MongoDB Shell جدید)
mongosh

# یا با mongo (Shell قدیمی)
mongo

# داخل shell:
show dbs
use premufy
db.stats()
```

---

## اسکریپت نصب خودکار

می‌توانی این اسکریپت را اجرا کنی (البته فایل tar.gz باید در Downloads باشد):

```bash
#!/bin/bash

# استخراج فایل
cd ~/Downloads
tar -xzf mongodb-macos-*.tgz

# انتقال به /usr/local/mongodb
sudo mkdir -p /usr/local/mongodb
sudo mv mongodb-macos-*/* /usr/local/mongodb/

# ایجاد پوشه داده
sudo mkdir -p /data/db
sudo chown -R $(whoami) /data/db

# ایجاد پوشه لاگ
sudo mkdir -p /usr/local/mongodb/logs
sudo chown -R $(whoami) /usr/local/mongodb/logs

# اضافه کردن به PATH
echo 'export PATH="/usr/local/mongodb/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

echo "✅ MongoDB نصب شد!"
echo "برای اجرا: mongod --dbpath /data/db"
```

---

## دستورات مفید

### توقف MongoDB:
```bash
# اگر به صورت دستی اجرا کرده‌ای، Ctrl+C بزن
# یا اگر Launch Agent استفاده می‌کنی:
launchctl stop org.mongodb.mongod

# یا پیدا کردن و کشتن پروسس:
pkill mongod
```

### شروع مجدد:
```bash
launchctl start org.mongodb.mongod
```

### چک کردن وضعیت:
```bash
# چک کردن پورت
lsof -i :27017

# چک کردن پروسس
ps aux | grep mongod | grep -v grep

# تست اتصال
mongosh --eval "db.adminCommand('ping')"
```

---

## تنظیم برای پروژه Premufy

در فایل `.env.local`:
```
MONGODB_URI=mongodb://localhost:27017/premufy
```

---

## نکات مهم

1. **معماری CPU**: اگر Mac M1/M2/M3 داری، باید نسخه `arm64` را دانلود کنی
2. **پوشه لاگ**: حتماً پوشه لاگ را ایجاد کن تا خطاها ثبت شوند
3. **Permission**: مطمئن شو که دسترسی‌های لازم را داری
4. **پورت**: پیش‌فرض MongoDB روی پورت `27017` است

