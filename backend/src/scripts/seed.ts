import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { Admin } from '../models/Admin';
import { Category } from '../models/Category';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { CatalogMeta } from '../models/CatalogMeta';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_SETTINGS,
} from '../constants/defaults';

/**
 * Idempotent seed script enforcing identical baseline schema keys across dev, staging, and prod.
 * Safe to re-run without overwriting existing business edits.
 */
async function seed() {
  await connectDatabase();

  // 1. Seed default Admin account (if username/password provided)
  if (env.ADMIN_USERNAME && (env.ADMIN_PASSWORD || env.ADMIN_PASSWORD_HASH_B64)) {
    const username = env.ADMIN_USERNAME.trim().toLowerCase();
    const existingAdmin = await Admin.findOne({ username }).lean();

    if (!existingAdmin) {
      let passwordHash: string;
      if (env.ADMIN_PASSWORD_HASH_B64) {
        const decoded = Buffer.from(env.ADMIN_PASSWORD_HASH_B64, 'base64').toString('utf8');
        if (!decoded.startsWith('$2')) {
          throw new Error('ADMIN_PASSWORD_HASH_B64 must decode to a valid bcrypt hash');
        }
        passwordHash = decoded;
      } else {
        passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD!, 12);
      }

      await Admin.create({
        username,
        passwordHash,
        role: 'admin',
      });
      console.log(`✅ Created initial admin account: "${username}"`);
    } else {
      console.log(`ℹ️ Admin account "${username}" already exists (skipped).`);
    }
  } else {
    console.warn('⚠️ ADMIN_USERNAME / ADMIN_PASSWORD not set — skipped admin seeding.');
  }

  // 2. Seed 7 canonical categories idempotently
  for (const cat of DEFAULT_CATEGORIES) {
    const exists = await Category.findOne({ slug: cat.slug }).lean();
    if (!exists) {
      await Category.create({
        ...cat,
        image: null,
      });
      console.log(`✅ Created category: ${cat.name}`);
    }
  }

  // 3. Seed singleton WebsiteSettings (preserving any admin edits already saved)
  await WebsiteSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    {
      $setOnInsert: {
        ...DEFAULT_SETTINGS,
        homepageSections: DEFAULT_HOMEPAGE_SECTIONS.map((s) => ({ ...s })),
      },
    },
    { upsert: true, new: true }
  );
  console.log('✅ Ensured WebsiteSettings singleton exists (Mangaldeep, +918155899991)');

  // 4. Seed singleton CatalogMeta version counter
  await CatalogMeta.findOneAndUpdate(
    { singletonKey: 'default' },
    { $setOnInsert: { singletonKey: 'default', version: 1 } },
    { upsert: true, new: true }
  );
  console.log('✅ Ensured CatalogMeta singleton exists');

  await disconnectDatabase();
  console.log('🎉 Database seed complete.');
}

seed().catch(async (err) => {
  console.error('❌ Seed failed:', err);
  await disconnectDatabase().catch(() => undefined);
  process.exit(1);
});
