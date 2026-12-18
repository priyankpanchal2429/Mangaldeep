import { Category } from '../models/Category';
import { Product } from '../models/Product';
import { AppError } from '../utils/AppError';
import { isValidObjectId, slugify } from '../utils/strings';
import { UploadService } from './upload.service';
import { CatalogVersionService } from './catalogVersion.service';

export class CategoryService {
  static async listCategories(includeInactive: boolean) {
    const filter = includeInactive ? {} : { active: true };
    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 }).lean();

    const counts = await Product.aggregate<{ _id: string; total: number; activeTotal: number }>([
      {
        $group: {
          _id: { $toString: '$categoryId' },
          total: { $sum: 1 },
          activeTotal: {
            $sum: { $cond: [{ $eq: ['$active', true] }, 1, 0] },
          },
        },
      },
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c]));

    return categories.map((cat) => {
      const id = String(cat._id);
      const stat = countMap.get(id);
      return {
        id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
        displayOrder: cat.displayOrder,
        active: cat.active,
        productCount: includeInactive ? (stat?.total ?? 0) : (stat?.activeTotal ?? 0),
        createdAt: cat.createdAt,
        updatedAt: cat.updatedAt,
      };
    });
  }

  static async getCategoryByIdOrSlug(idOrSlug: string, includeInactive: boolean) {
    const query = isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() };
    const category = await Category.findOne(includeInactive ? query : { ...query, active: true }).lean();

    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    const productCount = await Product.countDocuments({
      categoryId: category._id,
      ...(includeInactive ? {} : { active: true }),
    });

    return {
      id: String(category._id),
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      displayOrder: category.displayOrder,
      active: category.active,
      productCount,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  static async createCategory(payload: {
    name: string;
    description?: string;
    image?: { url: string; publicId: string; alt?: string } | null;
    displayOrder?: number;
    active?: boolean;
  }) {
    const slug = slugify(payload.name);
    if (!slug) {
      throw new AppError('Category name must produce a valid slug', 400, 'INVALID_NAME');
    }

    const existing = await Category.findOne({
      $or: [{ slug }, { name: new RegExp(`^${payload.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }],
    }).lean();

    if (existing) {
      throw new AppError('A category with this name already exists', 409, 'CATEGORY_EXISTS');
    }

    const created = await Category.create({
      name: payload.name,
      slug,
      description: payload.description ?? '',
      image: payload.image ?? null,
      displayOrder: payload.displayOrder ?? 0,
      active: payload.active ?? true,
    });

    await CatalogVersionService.bumpVersion();
    return { ...created.toJSON(), productCount: 0 };
  }

  static async updateCategory(
    id: string,
    payload: {
      name?: string;
      description?: string;
      image?: { url: string; publicId: string; alt?: string } | null;
      displayOrder?: number;
      active?: boolean;
    }
  ) {
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid category ID', 400, 'INVALID_ID');
    }

    const category = await Category.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    const oldImagePublicId = category.image?.publicId ?? null;

    if (payload.name && payload.name !== category.name) {
      const nextSlug = slugify(payload.name);
      const conflict = await Category.findOne({
        _id: { $ne: category._id },
        slug: nextSlug,
      }).lean();
      if (conflict) {
        throw new AppError('Another category with this name already exists', 409, 'CATEGORY_EXISTS');
      }
      category.name = payload.name;
      category.slug = nextSlug;
    }

    if (payload.description !== undefined) category.description = payload.description;
    if (payload.image !== undefined) category.image = payload.image;
    if (payload.displayOrder !== undefined) category.displayOrder = payload.displayOrder;
    if (payload.active !== undefined) category.active = payload.active;

    await category.save();

    const newImagePublicId = category.image?.publicId ?? null;
    if (oldImagePublicId && oldImagePublicId !== newImagePublicId) {
      await UploadService.deleteImage(oldImagePublicId);
    }

    await CatalogVersionService.bumpVersion();
    const productCount = await Product.countDocuments({ categoryId: category._id });
    return { ...category.toJSON(), productCount };
  }

  static async deleteCategory(id: string, reassignToCategoryId?: string) {
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid category ID', 400, 'INVALID_ID');
    }

    const category = await Category.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    const productCount = await Product.countDocuments({ categoryId: category._id });
    if (productCount > 0) {
      if (!reassignToCategoryId) {
        throw new AppError(
          `Cannot delete "${category.name}" because ${productCount} product(s) still belong to it. Reassign or remove them first.`,
          409,
          'CATEGORY_HAS_PRODUCTS',
          { productCount }
        );
      }

      if (reassignToCategoryId === id) {
        throw new AppError('Cannot reassign products to the same category being deleted', 400, 'INVALID_REASSIGN');
      }

      const target = await Category.findById(reassignToCategoryId).lean();
      if (!target) {
        throw new AppError('Target reassignment category not found', 404, 'TARGET_CATEGORY_NOT_FOUND');
      }

      await Product.updateMany({ categoryId: category._id }, { $set: { categoryId: target._id } });
    }

    const imagePublicId = category.image?.publicId ?? null;
    await category.deleteOne();

    if (imagePublicId) {
      await UploadService.deleteImage(imagePublicId);
    }

    await CatalogVersionService.bumpVersion();
    return { deletedId: id, reassignedProducts: productCount };
  }
}
