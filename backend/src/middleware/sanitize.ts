import { Request, Response, NextFunction } from 'express';

/**
 * Recursively strips MongoDB operator keys (starting with `$` or containing `.`)
 * from plain objects to neutralize NoSQL injection payloads.
 */
function stripUnsafeKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = stripUnsafeKeys(val);
    }
    return clean;
  }
  return value;
}

export function sanitizeRequest(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = stripUnsafeKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const cleaned = stripUnsafeKeys(req.query) as Record<string, unknown>;
    req.query = cleaned as Request['query'];
  }
  next();
}
