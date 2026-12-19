import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const listProductsController = asyncHandler(async (req: Request, res: Response) => {
  const result = await ProductService.listProducts({
    ...(req.query as Record<string, string | number | undefined>),
    isAdmin: Boolean(req.admin),
  });
  sendSuccess(
    res,
    {
      items: result.items,
      showPrices: result.showPrices,
      availableColors: result.availableColors,
      availableSizes: result.availableSizes,
    },
    200,
    result.meta
  );
});

export const getProductController = asyncHandler(async (req: Request, res: Response) => {
  const result = await ProductService.getProductByIdOrSlug(req.params.id, Boolean(req.admin));
  sendSuccess(res, result);
});

export const createProductController = asyncHandler(async (req: Request, res: Response) => {
  const product = await ProductService.createProduct(req.body as Record<string, unknown>);
  sendSuccess(res, product, 201);
});

export const updateProductController = asyncHandler(async (req: Request, res: Response) => {
  const product = await ProductService.updateProduct(req.params.id, req.body as Record<string, unknown>);
  sendSuccess(res, product);
});

export const deleteProductController = asyncHandler(async (req: Request, res: Response) => {
  const result = await ProductService.deleteProduct(req.params.id);
  sendSuccess(res, result);
});
