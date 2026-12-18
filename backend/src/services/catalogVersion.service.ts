import { CatalogMeta } from '../models/CatalogMeta';

/**
 * Tracks a monotonic version counter incremented whenever admin modifies any catalog entity.
 * Customers poll this lightweight endpoint to refresh stale queries without reinstalling the PWA.
 */
export class CatalogVersionService {
  static async getCurrentVersion(): Promise<{ version: number; updatedAt: Date }> {
    let meta = await CatalogMeta.findOne({ singletonKey: 'default' }).lean();
    if (!meta) {
      meta = await CatalogMeta.findOneAndUpdate(
        { singletonKey: 'default' },
        { $setOnInsert: { singletonKey: 'default', version: 1 } },
        { upsert: true, new: true }
      ).lean();
    }
    return {
      version: meta?.version ?? 1,
      updatedAt: meta?.updatedAt ?? new Date(),
    };
  }

  static async bumpVersion(): Promise<void> {
    await CatalogMeta.findOneAndUpdate(
      { singletonKey: 'default' },
      { $inc: { version: 1 } },
      { upsert: true, new: true }
    );
  }
}
