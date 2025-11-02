// اسکریپت برای چک کردن محصولات و slug‌ها
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/premufy';

const productSchema = new mongoose.Schema({
  title: String,
  slug: String,
  category: String,
  price: Number,
}, { collection: 'products' });

const Product = mongoose.model('Product', productSchema);

async function checkProducts() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ متصل به MongoDB شد\n');

    const products = await Product.find().select('title slug _id').lean();

    if (products.length === 0) {
      console.log('❌ محصولی یافت نشد');
    } else {
      console.log(`✅ ${products.length} محصول پیدا شد:\n`);
      products.forEach((product, index) => {
        console.log(`${index + 1}. عنوان: ${product.title}`);
        console.log(`   Slug: ${product.slug}`);
        console.log(`   ID: ${product._id}`);
        console.log(`   URL: /product/${product.slug}`);
        console.log('');
      });
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ خطا:', error.message);
    process.exit(1);
  }
}

checkProducts();

