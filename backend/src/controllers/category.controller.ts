import { Request, Response } from 'express';
import { CategoryService } from '../services/category.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const listCategoriesController = asyncHandler(async (req: Request, res: Response) => {
  const includeInactive = Boolean(req.admin) && req.query.active !== 'true';
  const categories = await CategoryService.listCategories(includeInactive);
  sendSuccess(res, categories);
});

export const getCategoryController = asyncHandler(async (req: Request, res: Response) => {
  const category = await CategoryService.getCategoryByIdOrSlug(req.params.id, Boolean(req.admin));
  sendSuccess(res, category);
});

export const createCategoryController = asyncHandler(async (req: Request, res: Response) => {
  const category = await CategoryService.createCategory(req.body);
  sendSuccess(res, category, 201);
});

export const updateCategoryController = asyncHandler(async (req: Request, res: Response) => {
  const category = await CategoryService.updateCategory(req.params.id, req.body);
  sendSuccess(res, category);
});

export const deleteCategoryController = asyncHandler(async (req: Request, res: Response) => {
  const reassignTo = req.query.reassignToCategoryId as string | undefined;
  const result = await CategoryService.deleteCategory(req.params.id, reassignTo);
  sendSuccess(res, result);
});
