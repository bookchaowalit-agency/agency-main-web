// Build time only (imported by the /tv server component): every showroom card with a QR code per action.
// Kept apart from lib/tv.ts so the qrcode package never reaches the browser bundle.
import QRCode from 'qrcode';
import { TV_REF, type TvOffer } from './tv.ts';
import { vrPanels, withVrReference } from './vr.ts';

export async function tvOffers(): Promise<TvOffer[]> {
  return Promise.all(
    vrPanels().map(async (panel) => ({
      ...panel,
      qr: await Promise.all(
        panel.actions.map(async (action) => {
          const url = withVrReference(action.url, TV_REF, 'tv');
          const qrSvg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 2, color: { dark: '#000000', light: '#ffffff' } });
          return { label: action.label, url, qrSvg };
        }),
      ),
    })),
  );
}

