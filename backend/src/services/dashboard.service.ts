import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { Banner } from '../models/Banner';

export class DashboardService {
  static async getStats() {
    const [
      totalProducts,
      activeProducts,
      inactiveProducts,
      totalCategories,
      outOfStockProducts,
      featuredProducts,
      newArrivals,
      activeBanners,
      recentDocs,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ active: true }),
      Product.countDocuments({ active: false }),
      Category.countDocuments(),
      Product.countDocuments({ availability: 'out_of_stock' }),
      Product.countDocuments({ featured: true }),
      Product.countDocuments({ newArrival: true }),
      Banner.countDocuments({ active: true }),
      Product.find()
        .populate('categoryId', 'name slug')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const recentProducts = recentDocs.map((doc) => {
      const cat = doc.categoryId as unknown as { _id: string; name: string; slug: string } | null;
      return {
        id: String(doc._id),
        name: doc.name,
        slug: doc.slug,
        sku: doc.sku,
        price: doc.price,
        availability: doc.availability,
        active: doc.active,
        featured: doc.featured,
        newArrival: doc.newArrival,
        categoryName: cat?.name ?? 'Uncategorized',
        thumbnailUrl: doc.images?.[0]?.url ?? null,
        createdAt: doc.createdAt,
      };
    });

    return {
      totalProducts,
      activeProducts,
      inactiveProducts,
      totalCategories,
      outOfStockProducts,
      featuredProducts,
      newArrivals,
      activeBanners,
      recentProducts,
    };
  }
}
