import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import Review from '@/models/Review';
import mongoose from 'mongoose';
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
  } catch (error: any) {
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

async function getSimilarProducts(productId: string, category?: string, brand?: string) {
  try {
    await connectDB();
    const query: any = { _id: { $ne: new mongoose.Types.ObjectId(productId) } };
    if (category) query.category = category;
    if (brand) query.brand = brand;
    
    const similar = await Product.find(query)
      .sort({ rating: -1, createdAt: -1 })
      .limit(6)
      .lean();
    return similar;
  } catch (error) {
    return [];
  }
}

// Generate SEO metadata for the product page
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }): Promise<Metadata> {
  try {
    let slug: string;
    if (params instanceof Promise) {
      const resolvedParams = await params;
      slug = resolvedParams.slug;
    } else {
      slug = params.slug;
    }

    const product = await getProduct(slug);
    
    if (!product) {
      return {
        title: 'محصول یافت نشد',
      };
    }

    const seo = (product as any).seo || {};
    const images = Array.isArray(product.images) && product.images.length > 0 
      ? product.images 
      : [seo.ogImage].filter(Boolean);

    return {
      title: seo.metaTitle || seo.ogTitle || product.title,
      description: seo.metaDescription || seo.ogDescription || product.description?.substring(0, 160),
      keywords: Array.isArray(seo.metaKeywords) ? seo.metaKeywords : undefined,
      openGraph: {
        title: seo.ogTitle || product.title,
        description: seo.ogDescription || product.description?.substring(0, 160),
        images: images.map(img => ({
          url: img,
          alt: product.title,
        })),
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: seo.ogTitle || product.title,
        description: seo.ogDescription || product.description?.substring(0, 160),
        images: images.length > 0 ? [images[0]] : undefined,
      },
      alternates: {
        canonical: seo.canonicalUrl || undefined,
      },
    };
  } catch (error) {
    return {
      title: 'محصول',
    };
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

    // Get similar products
    let similarProducts: any[] = [];
    try {
      similarProducts = await getSimilarProducts(
        product._id.toString(),
        (product as any).category,
        product.brand
      );
    } catch (similarError) {
      console.error('Error fetching similar products (non-critical):', similarError);
      similarProducts = [];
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
          hasVariants: product.hasVariants || false,
          variants: Array.isArray((product as any).variants) ? (product as any).variants : [],
          formConfig: (product as any).formConfig || null,
        }}
        reviews={Array.isArray(reviews) ? reviews : []}
        similarProducts={Array.isArray(similarProducts) ? similarProducts : []}
      />
    );
  } catch (error: any) {
    console.error('❌ Error in ProductPage:', error);
    console.error('Error stack:', error.stack);
    throw error; // Re-throw to show error page
  }
}

