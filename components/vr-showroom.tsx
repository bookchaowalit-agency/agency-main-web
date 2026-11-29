'use client';

import { useEffect, useRef, useState } from 'react';
import type { Showroom } from '@/lib/vr-scene';
import { vrReference, withVrReference, type VrPanel } from '@/lib/vr';

type Support = 'checking' | 'supported' | 'unsupported';

/** Whether this browser can open an immersive VR session (Meta Quest Browser, PC VR browsers). */
export async function immersiveVrSupported(xr: XRSystem | undefined): Promise<boolean> {
  if (!xr) return false;
  try {
    return await xr.isSessionSupported('immersive-vr');
  } catch {
    return false;
  }
}

// A press opens the payment or LINE page in this tab, after leaving VR: nothing is paid inside the headset.
export function VrShowroom({ panels }: { panels: readonly VrPanel[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showroomRef = useRef<Showroom | null>(null);
  const [support, setSupport] = useState<Support>('checking');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const ref = vrReference();
    void immersiveVrSupported(navigator.xr).then((ok) => !disposed && setSupport(ok ? 'supported' : 'unsupported'));
    Promise.all([import('@/lib/vr-scene'), document.fonts.ready])
      .then(([{ startShowroom }]) => {
        if (disposed) return;
        showroomRef.current = startShowroom(canvas, panels, {
          fontFamily: getComputedStyle(document.body).fontFamily,
          onSelect: ({ url }) => {
            const target = withVrReference(url, ref);
            void (showroomRef.current?.endVr() ?? Promise.resolve()).finally(() => window.location.assign(target));
          },
        });
      })
      .catch(() => !disposed && setFailed(true));
    return () => {
      disposed = true;
      showroomRef.current?.dispose();
      showroomRef.current = null;
    };
  }, [panels]);

  const enter = () => {
    showroomRef.current?.enterVr().catch(() => setSupport('unsupported'));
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
        {support === 'supported' ? (
          <button type="button" className="button button-dark" onClick={enter}>เข้าสู่ VR</button>
        ) : null}
        <p className="vr-status" role="status">
          {failed
            ? 'อุปกรณ์นี้แสดงภาพ 3 มิติไม่ได้ ดูแพ็กเกจและชำระเงินได้จากรายการด้านล่าง'
            : support === 'unsupported'
              ? 'เบราว์เซอร์นี้ยังไม่รองรับ VR ลากภาพเพื่อหมุนมองได้ หรือเปิดหน้านี้ใน Meta Quest Browser เพื่อเข้า VR'
              : support === 'supported'
                ? 'กด “เข้าสู่ VR” แล้วชี้คอนโทรลเลอร์หรือจีบนิ้วที่ปุ่มบนการ์ด'
                : 'กำลังตรวจว่าเบราว์เซอร์รองรับ VR หรือไม่'}
        </p>
      </div>
    </div>
  );
}
