import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const getDashboardStatsController = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await DashboardService.getStats();
  sendSuccess(res, stats);
});
