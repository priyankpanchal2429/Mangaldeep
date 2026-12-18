import { Request, Response } from 'express';
import { BannerService } from '../services/banner.service';
import { BannerPlacement } from '../models/Banner';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const listBannersController = asyncHandler(async (req: Request, res: Response) => {
  const banners = await BannerService.listBanners({
    placement: req.query.placement as BannerPlacement | undefined,
    active: req.query.active as string | undefined,
    isAdmin: Boolean(req.admin),
  });
  sendSuccess(res, banners);
});

export const createBannerController = asyncHandler(async (req: Request, res: Response) => {
  const banner = await BannerService.createBanner(req.body);
  sendSuccess(res, banner, 201);
});

export const updateBannerController = asyncHandler(async (req: Request, res: Response) => {
  const banner = await BannerService.updateBanner(req.params.id, req.body);
  sendSuccess(res, banner);
});

export const deleteBannerController = asyncHandler(async (req: Request, res: Response) => {
  const result = await BannerService.deleteBanner(req.params.id);
  sendSuccess(res, result);
});
