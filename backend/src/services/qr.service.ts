import QRCode from 'qrcode';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export class QrService {
  /**
   * Returns the canonical public customer catalog URL.
   * Explicitly forbids pointing QR codes at /admin or exposing credentials.
   */
  static getCatalogTargetUrl(): string {
    const url = new URL(env.FRONTEND_URL);
    if (url.pathname.toLowerCase().includes('admin')) {
      throw new AppError('QR target URL must not reference the admin panel', 500, 'INVALID_QR_TARGET');
    }
    url.username = '';
    url.password = '';
    url.search = '';
    url.hash = '';
    return url.toString().replace(/\/+$/, '');
  }

  static async generateDataUrl(size = 1024): Promise<{ targetUrl: string; dataUrl: string }> {
    const targetUrl = this.getCatalogTargetUrl();
    const dataUrl = await QRCode.toDataURL(targetUrl, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#8B1E2D',
        light: '#FFFFFF',
      },
    });
    return { targetUrl, dataUrl };
  }

  static async generatePngBuffer(size = 1024): Promise<Buffer> {
    const targetUrl = this.getCatalogTargetUrl();
    return QRCode.toBuffer(targetUrl, {
      type: 'png',
      width: size,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#8B1E2D',
        light: '#FFFFFF',
      },
    });
  }

  static async generateSvg(): Promise<string> {
    const targetUrl = this.getCatalogTargetUrl();
    return QRCode.toString(targetUrl, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#8B1E2D',
        light: '#FFFFFF',
      },
    });
  }
}
