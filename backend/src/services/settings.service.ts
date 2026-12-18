import { WebsiteSettings, IWebsiteSettings } from '../models/WebsiteSettings';
import { DEFAULT_HOMEPAGE_SECTIONS, DEFAULT_SETTINGS } from '../constants/defaults';
import { sanitizeWhatsappNumber } from '../utils/strings';
import { UploadService } from './upload.service';
import { CatalogVersionService } from './catalogVersion.service';

export class SettingsService {
  static async getSettings(): Promise<IWebsiteSettings> {
    let settings = await WebsiteSettings.findOne({ singletonKey: 'default' });
    if (!settings) {
      settings = await WebsiteSettings.findOneAndUpdate(
        { singletonKey: 'default' },
        {
          $setOnInsert: {
            ...DEFAULT_SETTINGS,
            homepageSections: DEFAULT_HOMEPAGE_SECTIONS.map((s) => ({ ...s })),
          },
        },
        { upsert: true, new: true }
      );
    }
    if (!settings) {
      throw new Error('Failed to initialize WebsiteSettings singleton');
    }
    return settings;
  }

  static async getPublicSettings() {
    const settings = await this.getSettings();
    const json = settings.toJSON() as Record<string, unknown>;
    delete json.singletonKey;
    return {
      ...json,
      homepageSections: [...settings.homepageSections].sort(
        (a, b) => a.displayOrder - b.displayOrder
      ),
    };
  }

  static async updateSettings(payload: Record<string, unknown>) {
    const current = await this.getSettings();
    const oldLogoPublicId = current.logo?.publicId ?? null;

    if (typeof payload.whatsappNumber === 'string') {
      payload.whatsappNumber = sanitizeWhatsappNumber(payload.whatsappNumber);
    }

    if (payload.socialLinks && typeof payload.socialLinks === 'object') {
      const incoming = payload.socialLinks as Record<string, string>;
      payload.socialLinks = {
        instagram: incoming.instagram ?? current.socialLinks.instagram,
        facebook: incoming.facebook ?? current.socialLinks.facebook,
        website: incoming.website ?? current.socialLinks.website,
      };
    }

    if (Array.isArray(payload.homepageSections)) {
      payload.homepageSections = [...payload.homepageSections].sort(
        (a, b) => Number(a.displayOrder) - Number(b.displayOrder)
      );
    }

    Object.assign(current, payload);
    await current.save();

    const newLogoPublicId = current.logo?.publicId ?? null;
    if (oldLogoPublicId && oldLogoPublicId !== newLogoPublicId) {
      await UploadService.deleteImage(oldLogoPublicId);
    }

    await CatalogVersionService.bumpVersion();
    return this.getPublicSettings();
  }
}
