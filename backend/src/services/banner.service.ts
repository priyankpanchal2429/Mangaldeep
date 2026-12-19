import { FilterQuery } from 'mongoose';
import { Banner, IBanner, BannerPlacement } from '../models/Banner';
import { AppError } from '../utils/AppError';
import { isValidObjectId } from '../utils/strings';
import { UploadService } from './upload.service';
import { CatalogVersionService } from './catalogVersion.service';

export class BannerService {
  static async listBanners(params: {
    placement?: BannerPlacement;
    active?: string;
    isAdmin: boolean;
  }) {
    const filter: FilterQuery<IBanner> = {};
    if (params.placement) filter.placement = params.placement;
    if (!params.isAdmin) {
      filter.active = true;
    } else if (params.active === 'true') {
      filter.active = true;
    } else if (params.active === 'false') {
      filter.active = false;
    }

    const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
    return banners.map((b) => ({
      id: String(b._id),
      title: b.title,
      description: b.description,
      image: b.image,
      link: b.link,
      placement: b.placement,
      active: b.active,
      displayOrder: b.displayOrder,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }));
  }

  static async createBanner(payload: {
    title: string;
    description?: string;
    image: { url: string; publicId: string; alt?: string };
    link?: string;
    placement?: BannerPlacement;
    active?: boolean;
    displayOrder?: number;
  }) {
    const created = await Banner.create(payload);
    await CatalogVersionService.bumpVersion();
    return created.toJSON();
  }

  static async updateBanner(
    id: string,
    payload: {
      title?: string;
      description?: string;
      image?: { url: string; publicId: string; alt?: string };
      link?: string;
      placement?: BannerPlacement;
      active?: boolean;
      displayOrder?: number;
    }
  ) {
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid banner ID', 400, 'INVALID_ID');
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      throw new AppError('Banner not found', 404, 'BANNER_NOT_FOUND');
    }

    const oldPublicId = banner.image?.publicId ?? null;
    if (payload.title !== undefined) banner.title = payload.title;
    if (payload.description !== undefined) banner.description = payload.description;
    if (payload.image !== undefined) banner.image = payload.image;
    if (payload.link !== undefined) banner.link = payload.link;
    if (payload.placement !== undefined) banner.placement = payload.placement;
    if (payload.active !== undefined) banner.active = payload.active;
    if (payload.displayOrder !== undefined) banner.displayOrder = payload.displayOrder;
    await banner.save();

    const newPublicId = banner.image?.publicId ?? null;
    if (oldPublicId && oldPublicId !== newPublicId) {
      await UploadService.deleteImage(oldPublicId);
    }

    await CatalogVersionService.bumpVersion();
    return banner.toJSON();
  }

  static async deleteBanner(id: string) {
    if (!isValidObjectId(id)) {
      throw new AppError('Invalid banner ID', 400, 'INVALID_ID');
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      throw new AppError('Banner not found', 404, 'BANNER_NOT_FOUND');
    }

    const publicId = banner.image?.publicId ?? null;
    await banner.deleteOne();

    if (publicId) {
      await UploadService.deleteImage(publicId);
    }

    await CatalogVersionService.bumpVersion();
    return { deletedId: id };
  }
}
