import { FilterQuery, SortOrder } from 'mongoose';
import { Product, IProduct } from '../models/Product';
import { Category } from '../models/Category';
import { AppError } from '../utils/AppError';
import { escapeRegex, isValidObjectId, normalizeSku, slugify } from '../utils/strings';
import { SettingsService } from './settings.service';
import { UploadService } from './upload.service';
import { CatalogVersionService } from './catalogVersion.service';
import { serializeProduct } from './product.serializer';

export interface ProductListParams {
  q?: string;
  category?: string;
  color?: string;
  size?: string;
  availability?: string;
  featured?: string;
  newArrival?: string;
  popular?: string;
  includeFacets?: string;
  active?: string;
  sort?: string;
  page?: number;
  limit?: number;
  isAdmin: boolean;
}

const SORT_MAP: Record<string, Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 },
  order: { displayOrder: 1, createdAt: -1 },
};

async function generateUniqueSlug(baseName: string, excludeId?: string): Promise<string> {
  const base = slugify(baseName) || 'product';
  let candidate = base;
  let suffix = 2;

  // Ensure slug uniqueness without failing on similarly named traditional outfits
  while (true) {
    const query: FilterQuery<IProduct> = { slug: candidate };
    if (excludeId && isValidObjectId(excludeId)) {
      query._id = { $ne: excludeId };
    }
    const exists = await Product.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

export class ProductService {
  static async listProducts(params: ProductListParams) {
    const settings = await SettingsService.getSettings();
    const redactPrice = !params.isAdmin && !settings.showPrices;

    const filter: FilterQuery<IProduct> = {};

    if (!params.isAdmin) {
      filter.active = true;
      const activeCats = await Category.find({ active: true }).select('_id').lean();
      filter.categoryId = { $in: activeCats.map((c) => c._id) };
    } else if (params.active === 'true') {
      filter.active = true;
    } else if (params.active === 'false') {
      filter.active = false;
    }

    if (params.category) {
      const catQuery = isValidObjectId(params.category)
        ? { _id: params.category }
        : { slug: params.category.toLowerCase() };
      const category = await Category.findOne(
        params.isAdmin ? catQuery : { ...catQuery, active: true }
      ).lean();

      if (!category) {
        return {
          items: [],
          showPrices: settings.showPrices,
          availableColors: [],
          availableSizes: [],
          meta: { page: params.page ?? 1, limit: params.limit ?? 12, total: 0, totalPages: 0 },
        };
      }
      filter.categoryId = category._id;
    }

    // Collect dynamic color & size options within the current category/active scope
    const facetScopeFilter: FilterQuery<IProduct> = { ...filter };

    if (params.q) {
      const rx = new RegExp(escapeRegex(params.q.trim()), 'i');
      filter.$or = [{ name: rx }, { sku: rx }, { fabric: rx }, { colors: rx }];
    }

    if (params.color) {
      const colorRx = new RegExp(`^${escapeRegex(params.color.trim())}$`, 'i');
      filter.colors = colorRx;
    }

    if (params.size) {
      const sizeRx = new RegExp(`^${escapeRegex(params.size.trim())}$`, 'i');
      filter.sizes = sizeRx;
    }

    if (params.availability) filter.availability = params.availability;
    if (params.featured === 'true') filter.featured = true;
    if (params.newArrival === 'true') filter.newArrival = true;
    if (params.popular === 'true') filter.popular = true;

    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(60, Math.max(1, params.limit ?? 12));
    const skip = (page - 1) * limit;

    // Prevent sorting by price when prices are hidden from public users
    let sortKey = params.sort ?? 'newest';
    if (redactPrice && (sortKey === 'price_asc' || sortKey === 'price_desc')) {
      sortKey = 'newest';
    }
    const sort = SORT_MAP[sortKey] ?? SORT_MAP.newest;

    const shouldIncludeFacets = params.includeFacets === 'true';

    const [docs, total, rawColors, rawSizes] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug active')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
      shouldIncludeFacets ? Product.distinct('colors', facetScopeFilter) : Promise.resolve([]),
      shouldIncludeFacets ? Product.distinct('sizes', facetScopeFilter) : Promise.resolve([]),
    ]);

    const colorMap = new Map<string, string>();
    for (const c of rawColors) {
      if (typeof c === 'string') {
        const trimmed = c.trim();
        if (trimmed && !colorMap.has(trimmed.toLowerCase())) {
          colorMap.set(trimmed.toLowerCase(), trimmed);
        }
      }
    }
    const availableColors = Array.from(colorMap.values()).sort((a, b) => a.localeCompare(b));

    const sizeMap = new Map<string, string>();
    for (const s of rawSizes) {
      if (typeof s === 'string') {
        const trimmed = s.trim();
        if (trimmed && !sizeMap.has(trimmed.toLowerCase())) {
          sizeMap.set(trimmed.toLowerCase(), trimmed);
        }
      }
    }
    const availableSizes = Array.from(sizeMap.values()).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );

    return {
      items: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>, redactPrice)),
      showPrices: settings.showPrices,
      availableColors,
      availableSizes,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getProductByIdOrSlug(idOrSlug: string, isAdmin: boolean) {
    const settings = await SettingsService.getSettings();
    const redactPrice = !isAdmin && !settings.showPrices;

    const query: FilterQuery<IProduct> = isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    if (!isAdmin) {
      query.active = true;
    }

    const doc = await Product.findOne(query).populate('categoryId', 'name slug active').lean();
    if (!doc) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    if (!isAdmin) {
      const cat = doc.categoryId as unknown as { active?: boolean } | null;
      if (!cat || cat.active === false) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }
    }

    return {
      product: serializeProduct(doc as unknown as Record<string, unknown>, redactPrice),
      showPrices: settings.showPrices,
    };
  }

  static async createProduct(payload: Record<string, unknown>) {
    const categoryId = String(payload.categoryId);
    const category = await Category.findById(categoryId).lean();
    if (!category) {
      throw new AppError('Selected category does not exist', 400, 'CATEGORY_NOT_FOUND');
    }

    const normalizedSku = normalizeSku(String(payload.sku));
    const skuConflict = await Product.exists({ sku: normalizedSku });
    if (skuConflict) {
      throw new AppError(`Product code "${normalizedSku}" is already in use`, 409, 'SKU_EXISTS');
    }

    const slug = await generateUniqueSlug(String(payload.name));
    const images = Array.isArray(payload.images)
      ? payload.images.map((img, index) => ({ ...img, order: index }))
      : [];

    const created = await Product.create({
      ...payload,
      sku: normalizedSku,
      slug,
      images,
    });

    await CatalogVersionService.bumpVersion();
    const populated = await Product.findById(created._id).populate('categoryId', 'name slug active').lean();
    return serializeProduct(populated as unknown as Record<string, unknown>, false);
  }

  static async updateProduct(id: string, payload: Record<string, unknown>) {
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid product ID', 400, 'INVALID_ID');
    }

    const product = await Product.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    if (payload.categoryId !== undefined) {
      const catExists = await Category.exists({ _id: payload.categoryId });
      if (!catExists) {
        throw new AppError('Selected category does not exist', 400, 'CATEGORY_NOT_FOUND');
      }
    }

    if (payload.sku !== undefined) {
      const normalizedSku = normalizeSku(String(payload.sku));
      if (normalizedSku !== product.sku) {
        const conflict = await Product.exists({ _id: { $ne: product._id }, sku: normalizedSku });
        if (conflict) {
          throw new AppError(`Product code "${normalizedSku}" is already in use`, 409, 'SKU_EXISTS');
        }
        payload.sku = normalizedSku;
      }
    }

    if (payload.name !== undefined && payload.name !== product.name) {
      payload.slug = await generateUniqueSlug(String(payload.name), String(product._id));
    }

    const oldImageIds = product.images.map((img) => img.publicId);

    if (Array.isArray(payload.images)) {
      payload.images = payload.images.map((img, index) => ({ ...img, order: index }));
    }

    Object.assign(product, payload);
    await product.save();

    if (Array.isArray(payload.images)) {
      const nextIds = new Set(product.images.map((img) => img.publicId));
      const removedIds = oldImageIds.filter((pid) => !nextIds.has(pid));
      if (removedIds.length > 0) {
        await UploadService.deleteImages(removedIds);
      }
    }

    await CatalogVersionService.bumpVersion();
    const populated = await Product.findById(product._id).populate('categoryId', 'name slug active').lean();
    return serializeProduct(populated as unknown as Record<string, unknown>, false);
  }

  static async deleteProduct(id: string) {
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid product ID', 400, 'INVALID_ID');
    }

    const product = await Product.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    const imageIds = product.images.map((img) => img.publicId);
    await product.deleteOne();

    if (imageIds.length > 0) {
      await UploadService.deleteImages(imageIds);
    }

    await CatalogVersionService.bumpVersion();
    return { deletedId: id };
  }
}
