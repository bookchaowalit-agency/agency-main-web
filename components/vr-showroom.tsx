'use client';

import { useEffect, useRef, useState } from 'react';
import type { Showroom } from '@/lib/vr-scene';
import { vrReference, withVrReference, type VrPanel, type ShowroomChannel as XrChannel } from '@/lib/vr';

export type Support = 'checking' | 'supported' | 'unsupported';

/** Whether this browser can open an immersive session: VR (Quest Browser, PC VR) or AR (Android Chrome, Quest 3). */
export async function immersiveVrSupported(xr: XRSystem | undefined, channel: XrChannel = 'vr'): Promise<boolean> {
  if (!xr) return false;
  try {
    return await xr.isSessionSupported(channel === 'ar' ? 'immersive-ar' : 'immersive-vr');
  } catch {
    return false;
  }
}

const COPY = {
  vr: {
    button: 'เข้าสู่ VR',
    enterError: 'เข้า VR ไม่สำเร็จ ตรวจว่าอนุญาตให้เว็บใช้ VR แล้วกด “เข้าสู่ VR” อีกครั้ง',
    unsupported: 'เบราว์เซอร์นี้ยังไม่รองรับ VR ลากภาพเพื่อหมุนมองได้ หรือเปิดหน้านี้ใน Meta Quest Browser เพื่อเข้า VR',
    supported: 'กด “เข้าสู่ VR” แล้วชี้คอนโทรลเลอร์หรือจีบนิ้วที่ปุ่มบนการ์ด',
  },
  ar: {
    button: 'เปิด AR',
    enterError: 'เปิด AR ไม่สำเร็จ ตรวจว่าอนุญาตให้เว็บใช้กล้องแล้วกด “เปิด AR” อีกครั้ง',
    unsupported: 'เบราว์เซอร์นี้เปิด AR แบบรอบตัวไม่ได้ บน iPhone ให้แตะการ์ดด้านบนเพื่อดูใน AR บน Android เปิดหน้านี้ใน Chrome',
    supported: 'กด “เปิด AR” แล้วแตะปุ่มบนการ์ดที่ลอยอยู่รอบตัว',
  },
} as const;

/** The status line under the showroom. */
export function vrStatus(state: { support: Support; failed: boolean; enterError: boolean }, channel: XrChannel = 'vr'): string {
  const copy = COPY[channel];
  if (state.failed) return 'อุปกรณ์นี้แสดงภาพ 3 มิติไม่ได้ ดูแพ็กเกจและชำระเงินได้จากรายการด้านล่าง';
  if (state.enterError) return copy.enterError;
  if (state.support === 'unsupported') return copy.unsupported;
  if (state.support === 'supported') return copy.supported;
  return channel === 'ar' ? 'กำลังตรวจว่าเบราว์เซอร์เปิด AR ได้หรือไม่' : 'กำลังตรวจว่าเบราว์เซอร์รองรับ VR หรือไม่';
}

// A press opens the payment or LINE page in this tab, after leaving VR/AR: nothing is paid inside the session.
export function VrShowroom({ panels, channel = 'vr' }: { panels: readonly VrPanel[]; channel?: XrChannel }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showroomRef = useRef<Showroom | null>(null);
  const [support, setSupport] = useState<Support>('checking');
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [enterError, setEnterError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const ref = vrReference();
    void immersiveVrSupported(navigator.xr, channel).then((ok) => !disposed && setSupport(ok ? 'supported' : 'unsupported'));
    Promise.all([import('@/lib/vr-scene'), document.fonts.ready])
      .then(([{ startShowroom }]) => {
        if (disposed) return;
        showroomRef.current = startShowroom(canvas, panels, {
          fontFamily: getComputedStyle(document.body).fontFamily,
          onSelect: ({ url }) => {
            const target = withVrReference(url, ref, channel);
            void (showroomRef.current?.endVr() ?? Promise.resolve()).finally(() => window.location.assign(target));
          },
        });
        setReady(true);
      })
      .catch(() => !disposed && setFailed(true));
    return () => {
      disposed = true;
      showroomRef.current?.dispose();
      showroomRef.current = null;
    };
  }, [panels, channel]);

  const enter = () => {
    // A refused permission or a busy headset is not "unsupported": keep the button so the visitor can retry.
    setEnterError(false);
    showroomRef.current?.enterVr(channel === 'ar' ? 'immersive-ar' : 'immersive-vr').catch(() => setEnterError(true));
  };

  return (
    <div className="vr-stage">
      <canvas
        ref={canvasRef}
        className="vr-canvas"
        role="img"
        aria-label="โชว์รูม 3 มิติ แสดงแพ็กเกจและราคาเดียวกับรายการด้านล่าง ลากเพื่อหมุนมอง แตะปุ่มบนการ์ดเพื่อขอใบเสนอราคาหรือชำระเงิน"
      />
      <div className="vr-controls">
        {support === 'supported' && ready ? (
          <button type="button" className="button button-dark" onClick={enter}>{COPY[channel].button}</button>
        ) : null}
        <p className="vr-status" role="status">
          {vrStatus({ support, failed, enterError }, channel)}
        </p>
      </div>
    </div>
  );
}
