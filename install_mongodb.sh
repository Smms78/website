#!/bin/bash

echo "🚀 در حال نصب MongoDB..."

# روش 1: با sudo (اگر دسترسی داری)
echo ""
echo "روش 1: نصب در /usr/local/mongodb (نیاز به sudo)"
echo "دستورات زیر را اجرا کن:"
echo ""
echo "sudo mkdir -p /usr/local/mongodb"
echo "sudo cp -R ~/Downloads/mongodb-macos-aarch64--8.2.1/* /usr/local/mongodb/"
echo "sudo mkdir -p /data/db"
echo "sudo chown -R \$(whoami) /data/db"
echo ""

# روش 2: بدون sudo (پیشنهادی برای تست)
echo "روش 2: نصب در مسیر home (بدون sudo) - اجرا می‌کنم..."
echo ""

# ایجاد پوشه MongoDB در home
mkdir -p ~/mongodb
cp -R ~/Downloads/mongodb-macos-aarch64--8.2.1/* ~/mongodb/

# ایجاد پوشه داده
mkdir -p ~/mongodb-data

# اضافه کردن به PATH
if ! grep -q 'mongodb/bin' ~/.zshrc; then
    echo 'export PATH="$HOME/mongodb/bin:$PATH"' >> ~/.zshrc
    echo "✅ PATH اضافه شد به .zshrc"
fi

# بارگذاری PATH
export PATH="$HOME/mongodb/bin:$PATH"

# تست نسخه
echo ""
echo "✅ نصب کامل شد!"
echo ""
echo "نسخه MongoDB:"
~/mongodb/bin/mongod --version

echo ""
echo "📝 برای اجرای MongoDB این دستور را بزن:"
echo "~/mongodb/bin/mongod --dbpath ~/mongodb-data --fork --logpath ~/mongodb-logs/mongod.log"
echo ""
echo "یا اگر PATH را reload کردی:"
echo "mongod --dbpath ~/mongodb-data --fork --logpath ~/mongodb-logs/mongod.log"
echo ""
echo "برای تست اتصال:"
echo "~/mongodb/bin/mongosh"
echo ""

