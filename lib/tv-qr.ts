// Build time only (imported by the /tv, /watch and /car server components): every showroom card with a QR code
// per action. Kept apart from lib/tv.ts so the qrcode package never reaches the browser bundle.
import QRCode from 'qrcode';
import { TV_REF, type TvOffer } from './tv.ts';
import { vrPanels, withVrReference, type XrChannel } from './vr.ts';

/** Cards with their actions' links tagged client_reference_id=<channel>_<ref>, each with a QR code. */
export async function qrOffers(channel: XrChannel, ref: string): Promise<TvOffer[]> {
  return Promise.all(
    vrPanels().map(async (panel) => ({
      ...panel,
      qr: await Promise.all(
        panel.actions.map(async (action) => {
          const url = withVrReference(action.url, ref, channel);
          // margin 4 = the standard 4-module quiet zone; the pages around these codes are dark.
          const qrSvg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } });
          return { label: action.label, url, qrSvg };
        }),
      ),
    })),
  );
}

export const tvOffers = () => qrOffers('tv', TV_REF);
