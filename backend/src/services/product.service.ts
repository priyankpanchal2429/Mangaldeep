import { FilterQuery, SortOrder } from 'mongoose';
import { Product, IProduct } from '../models/Product';
import { Category } from '../models/Category';
import { AppError } from '../utils/AppError';
import { escapeRegex, isValidObjectId, normalizeSku, slugify } from '../utils/strings';
import { SettingsService } from './settings.service';
import { UploadService } from './upload.service';
import { CatalogVersionService } from './catalogVersion.service';

export interface ProductListParams {
  q?: string;
  category?: string;
  availability?: string;
  featured?: string;
  newArrival?: string;
  popular?: string;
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

function serializeProduct(doc: Record<string, unknown>, redactPrice: boolean) {
  const categoryRaw = doc.categoryId as Record<string, unknown> | undefined;
  const images = Array.isArray(doc.images)
    ? [...doc.images].sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
    : [];

  return {
    id: String(doc._id ?? doc.id),
    name: doc.name,
    slug: doc.slug,
    sku: doc.sku,
    description: doc.description ?? '',
    category:
      categoryRaw && typeof categoryRaw === 'object' && '_id' in categoryRaw
        ? {
            id: String(categoryRaw._id),
            name: categoryRaw.name,
            slug: categoryRaw.slug,
            active: categoryRaw.active,
          }
        : null,
    categoryId:
      categoryRaw && typeof categoryRaw === 'object' && '_id' in categoryRaw
        ? String(categoryRaw._id)
        : String(doc.categoryId),
    images,
    // Security rule: never leak prices in public API responses when showPrices is false
    price: redactPrice ? null : (doc.price ?? null),
    colors: doc.colors ?? [],
    sizes: doc.sizes ?? [],
    fabric: doc.fabric ?? '',
    availability: doc.availability,
    featured: Boolean(doc.featured),
    newArrival: Boolean(doc.newArrival),
    popular: Boolean(doc.popular),
    displayOrder: Number(doc.displayOrder ?? 0),
    active: Boolean(doc.active),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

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
          meta: { page: params.page ?? 1, limit: params.limit ?? 12, total: 0, totalPages: 0 },
        };
      }
      filter.categoryId = category._id;
    }

    if (params.q) {
      const rx = new RegExp(escapeRegex(params.q.trim()), 'i');
      filter.$or = [{ name: rx }, { sku: rx }, { fabric: rx }];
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

    const [docs, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug active')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return {
      items: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>, redactPrice)),
      showPrices: settings.showPrices,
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
      throw new AppError(`Product SKU "${normalizedSku}" is already in use`, 409, 'SKU_EXISTS');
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
          throw new AppError(`Product SKU "${normalizedSku}" is already in use`, 409, 'SKU_EXISTS');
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
