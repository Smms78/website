#!/bin/bash

# اسکریپت برای اجرای MongoDB

export PATH="$HOME/mongodb/bin:$PATH"

echo "🚀 در حال شروع MongoDB..."
echo "برای توقف، Ctrl+C بزن"
echo ""

# اجرای MongoDB
mongod --dbpath ~/mongodb-data --logpath ~/mongodb-logs/mongod.log

