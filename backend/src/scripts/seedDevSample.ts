import { env, isProduction } from '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { Category } from '../models/Category';
import { Product } from '../models/Product';
import { Banner } from '../models/Banner';
import { CatalogVersionService } from '../services/catalogVersion.service';

/**
 * Development-only sample catalog preview script.
 * Strictly blocked in production so mock/sample items never enter a live store database.
 */
async function seedDevSample() {
  if (isProduction) {
    console.error('❌ Refusing to run seedDevSample in production environment.');
    process.exit(1);
  }

  await connectDatabase();
  console.log(`ℹ️ Running dev-only sample seed in ${env.NODE_ENV} mode...`);

  const categories = await Category.find().lean();
  const bySlug = new Map(categories.map((c) => [c.slug, c._id]));

  const sampleProducts = [
    {
      name: 'Kanjeevaram Maroon Silk Saree',
      slug: 'kanjeevaram-maroon-silk-saree',
      sku: 'MD-SAR-001',
      description: 'Handwoven pure silk Kanjeevaram saree adorned with traditional gold zari border and rich bridal pallu.',
      categoryId: bySlug.get('sarees'),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=85',
          publicId: 'dev-sample/saree-001',
          alt: 'Kanjeevaram Maroon Silk Saree',
          order: 0,
        },
      ],
      price: 18500,
      colors: ['Deep Maroon', 'Antique Gold'],
      sizes: ['Free Size (6.3m with blouse piece)'],
      fabric: 'Pure Mulberry Silk with Zari',
      availability: 'in_stock',
      featured: true,
      newArrival: true,
      popular: true,
      displayOrder: 1,
      active: true,
    },
    {
      name: 'Navratri Mirror Work Chaniya Choli',
      slug: 'navratri-mirror-work-chaniya-choli',
      sku: 'MD-CHC-001',
      description: 'Flared festive chaniya choli finished with authentic Kutchi embroidery, hand-stitched mirrors, and contrasted dupatta.',
      categoryId: bySlug.get('chaniya-choli'),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=85',
          publicId: 'dev-sample/chaniya-001',
          alt: 'Navratri Mirror Work Chaniya Choli',
          order: 0,
        },
      ],
      price: 14200,
      colors: ['Crimson', 'Ivory', 'Gold'],
      sizes: ['S', 'M', 'L', 'XL'],
      fabric: 'Pure Cotton Silk',
      availability: 'in_stock',
      featured: true,
      newArrival: true,
      popular: false,
      displayOrder: 2,
      active: true,
    },
    {
      name: 'Bridal Zardosi Velvet Lehenga',
      slug: 'bridal-zardosi-velvet-lehenga',
      sku: 'MD-LEH-001',
      description: 'Statement bridal lehenga set crafted with intricate zardosi motifs, scalloped hem, and matching sheer dupatta.',
      categoryId: bySlug.get('lehengas'),
      images: [
        {
          url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=85',
          publicId: 'dev-sample/lehenga-001',
          alt: 'Bridal Zardosi Velvet Lehenga',
          order: 0,
        },
      ],
      price: 42000,
      colors: ['Wine Maroon', 'Champagne'],
      sizes: ['S', 'M', 'L', 'Custom Made'],
      fabric: 'Micro Velvet & Silk Organza',
      availability: 'made_to_order',
      featured: true,
      newArrival: false,
      popular: true,
      displayOrder: 3,
      active: true,
    },
  ];

  for (const item of sampleProducts) {
    if (!item.categoryId) continue;
    await Product.findOneAndUpdate(
      { sku: item.sku },
      { $setOnInsert: item },
      { upsert: true }
    );
  }

  const bannerCount = await Banner.countDocuments();
  if (bannerCount === 0) {
    await Banner.create([
      {
        title: 'Festive Heritage Collection',
        description: 'Handpicked silk sarees, bridal lehengas, and heirloom drapes crafted for timeless celebrations.',
        image: {
          url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1600&q=85',
          publicId: 'dev-sample/hero-001',
          alt: 'Mangaldeep Festive Heritage Collection',
        },
        link: '/products?featured=true',
        placement: 'hero',
        active: true,
        displayOrder: 1,
      },
      {
        title: 'Bridal & Wedding Edit',
        description: 'Book a WhatsApp consultation for custom sizing, bridal styling, and exclusive showroom pieces.',
        image: {
          url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1600&q=85',
          publicId: 'dev-sample/promo-001',
          alt: 'Bridal & Wedding Edit',
        },
        link: '/products?category=lehengas',
        placement: 'promo',
        active: true,
        displayOrder: 1,
      },
    ]);
  }

  await CatalogVersionService.bumpVersion();
  await disconnectDatabase();
  console.log('✅ Dev sample data ready.');
}

seedDevSample().catch(async (err) => {
  console.error('❌ Dev sample seed failed:', err);
  await disconnectDatabase().catch(() => undefined);
  process.exit(1);
});
