import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { Banner } from '../models/Banner';

export class DashboardService {
  static async getStats() {
    const [productCounts, totalCategories, activeBanners, recentDocs] = await Promise.all([
      Product.aggregate<{
        totalProducts: Array<{ count: number }>;
        activeProducts: Array<{ count: number }>;
        inactiveProducts: Array<{ count: number }>;
        outOfStockProducts: Array<{ count: number }>;
        featuredProducts: Array<{ count: number }>;
        newArrivals: Array<{ count: number }>;
      }>([
        {
          $facet: {
            totalProducts: [{ $count: 'count' }],
            activeProducts: [{ $match: { active: true } }, { $count: 'count' }],
            inactiveProducts: [{ $match: { active: false } }, { $count: 'count' }],
            outOfStockProducts: [{ $match: { availability: 'out_of_stock' } }, { $count: 'count' }],
            featuredProducts: [{ $match: { featured: true } }, { $count: 'count' }],
            newArrivals: [{ $match: { newArrival: true } }, { $count: 'count' }],
          },
        },
      ]),
      Category.countDocuments(),
      Banner.countDocuments({ active: true }),
      Product.find()
        .populate('categoryId', 'name slug')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const facets = productCounts[0];
    const totalProducts = facets?.totalProducts[0]?.count ?? 0;
    const activeProducts = facets?.activeProducts[0]?.count ?? 0;
    const inactiveProducts = facets?.inactiveProducts[0]?.count ?? 0;
    const outOfStockProducts = facets?.outOfStockProducts[0]?.count ?? 0;
    const featuredProducts = facets?.featuredProducts[0]?.count ?? 0;
    const newArrivals = facets?.newArrivals[0]?.count ?? 0;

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
