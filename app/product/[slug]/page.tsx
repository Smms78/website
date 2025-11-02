import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import Review from '@/models/Review';
import ProductPageClient from './ProductPageClient';

async function getProduct(slug: string) {
  try {
    await connectDB();
    console.log('🔍 Original slug from URL:', slug);
    console.log('🔍 Slug type:', typeof slug);
    console.log('🔍 Slug length:', slug.length);
    
    // Normalize slug - remove any whitespace
    const normalizedSlug = slug.trim();
    
    // Next.js should already decode the slug, but let's try multiple approaches
    const slugsToTry: string[] = [];
    
    // Add normalized slug
    slugsToTry.push(normalizedSlug);
    
    // Try decoding (handle errors)
    try {
      const decoded = decodeURIComponent(normalizedSlug);
      if (decoded !== normalizedSlug && !slugsToTry.includes(decoded)) {
        slugsToTry.push(decoded);
      }
    } catch (e) {
      // If decode fails, continue
    }
    
    // Try double decoding
    try {
      const doubleDecoded = decodeURIComponent(decodeURIComponent(normalizedSlug));
      if (doubleDecoded !== normalizedSlug && !slugsToTry.includes(doubleDecoded)) {
        slugsToTry.push(doubleDecoded);
      }
    } catch (e) {
      // If decode fails, continue
    }
    
    console.log('🔍 Slugs to try:', slugsToTry);
    
    // Try each slug variant
    for (const slugToTry of slugsToTry) {
      try {
        // Exact match
        console.log(`🔎 Trying exact match: "${slugToTry}"`);
        let product = await Product.findOne({ slug: slugToTry }).lean();
        
        if (product) {
          console.log('✅ Product found!');
          return product;
        }
        
        // Try with regex (case-insensitive, but exact match otherwise)
        const escapedSlug = slugToTry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        product = await Product.findOne({ 
          slug: { $regex: new RegExp(`^${escapedSlug}$`, 'i') } 
        }).lean();
        
        if (product) {
          console.log('✅ Product found with regex!');
          return product;
        }
      } catch (decodeError) {
        console.log(`⚠️ Error with slug "${slugToTry}":`, decodeError);
        continue;
      }
    }
    
    // Last resort: check all products (for debugging)
    console.log('⚠️ Product not found with any slug variant');
    const allProducts = await Product.find({}).select('slug title').lean();
    console.log('📦 Available products in DB:');
    allProducts.forEach(p => {
      console.log(`  - Slug: "${p.slug}" | Title: "${p.title}"`);
      console.log(`    Slug length: ${(p.slug || '').length}`);
    });
    
    // Try to find by string comparison (more reliable than Buffer)
    for (const dbProduct of allProducts) {
      for (const urlSlug of slugsToTry) {
        // Normalize both strings for comparison
        const dbSlug = (dbProduct.slug || '').trim();
        const urlSlugTrimmed = urlSlug.trim();
        
        if (dbSlug === urlSlugTrimmed) {
          console.log('✅ Found by string comparison!');
          return await Product.findById(dbProduct._id).lean();
        }
        
        // Also try case-insensitive comparison
        if (dbSlug.toLowerCase() === urlSlugTrimmed.toLowerCase()) {
          console.log('✅ Found by case-insensitive comparison!');
          return await Product.findById(dbProduct._id).lean();
        }
      }
    }
    
    console.log('❌ Product not found');
    return null;
  } catch (error) {
    console.error('❌ Error fetching product:', error);
    console.error('Error stack:', error?.stack);
    return null;
  }
}

async function getReviews(productId: string) {
  try {
    await connectDB();
    const reviews = await Review.find({ productId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    return reviews;
  } catch (error) {
    return [];
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  try {
    // Handle both Next.js 14 and 15 params format
    let slug: string;
    if (params instanceof Promise) {
      const resolvedParams = await params;
      slug = resolvedParams.slug;
    } else {
      slug = params.slug;
    }

    console.log('📄 ProductPage called with slug:', slug);

    const product = await getProduct(slug);
    
    if (!product) {
      console.log('❌ Product not found, showing 404');
      notFound();
    }

    console.log('✅ Product found, rendering page for:', product.title);
    
    // Safely get reviews
    let reviews: any[] = [];
    try {
      reviews = await getReviews(product._id.toString());
    } catch (reviewError) {
      console.error('Error fetching reviews (non-critical):', reviewError);
      reviews = [];
    }
    
    return (
      <ProductPageClient
        product={{
          _id: product._id?.toString() || '',
          slug: product.slug || '',
          title: product.title || '',
          price: product.price || 0,
          discount: product.discount,
          images: Array.isArray(product.images) ? product.images : [],
          rating: typeof product.rating === 'number' ? product.rating : 0,
          reviewsCount: typeof product.reviewsCount === 'number' ? product.reviewsCount : 0,
          brand: product.brand || '',
          stock: typeof product.stock === 'number' ? product.stock : 0,
          description: product.description || '',
          specifications: (product.specifications && typeof product.specifications === 'object') 
            ? (product.specifications as Record<string, string>) 
            : {},
        }}
        reviews={Array.isArray(reviews) ? reviews : []}
      />
    );
  } catch (error: any) {
    console.error('❌ Error in ProductPage:', error);
    console.error('Error stack:', error.stack);
    throw error; // Re-throw to show error page
  }
}

