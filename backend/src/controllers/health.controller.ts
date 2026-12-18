import { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';

export const healthController = asyncHandler(async (_req: Request, res: Response) => {
  const dbStatus = getDatabaseStatus();
  const isHealthy = dbStatus === 'connected';
  sendSuccess(
    res,
    {
      status: isHealthy ? 'ok' : 'degraded',
      db: dbStatus,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    isHealthy ? 200 : 503
  );
});
