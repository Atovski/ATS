// PDF sayfasını çizer ve üstüne seçili okuyucunun okuma sırasını yazar. Numaralar aşağıdan yukarı
// gidiyorsa sorun gözle görülür. Bir kutuya tıklamak satırı seçer.
import { useEffect, useRef, useState } from 'react';
import type { OkunanSatir } from '../../motor/tipler';
import { pdfjsYukle } from '../pdfjsTarayici';

interface Gorunum {
  genislik: number;
  yukseklik: number;
  noktaya: (x: number, y: number) => [number, number];
}

export function PdfSayfasi(p: { veri: Uint8Array; sayfa: number; satirlar: OkunanSatir[]; secili: number | null; onSec: (no: number) => void }) {
  const { veri, sayfa, satirlar, secili, onSec } = p;
  const kapRef = useRef<HTMLDivElement>(null);
  const tuvalRef = useRef<HTMLCanvasElement>(null);
  const [gorunum, setGorunum] = useState<Gorunum | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    let iptal = false;
    let yukleme: { destroy(): Promise<void> } | null = null;
    let cizim: { cancel(): void } | null = null;
    (async () => {
      const pdfjs = await pdfjsYukle();
      const gorev = pdfjs.getDocument({ data: veri.slice() });
      yukleme = gorev;
      const belge = await gorev.promise;
      const s = await belge.getPage(sayfa);
      const temel = s.getViewport({ scale: 1 });
      const olcek = Math.min(1.5, (kapRef.current?.clientWidth ?? 600) / temel.width);
      const vp = s.getViewport({ scale: olcek });
      const tuval = tuvalRef.current;
      if (!tuval || iptal) return;
      const dpr = window.devicePixelRatio || 1;
      tuval.width = Math.floor(vp.width * dpr);
      tuval.height = Math.floor(vp.height * dpr);
      tuval.style.width = `${vp.width}px`;
      tuval.style.height = `${vp.height}px`;
      const r = s.render({
        canvas: tuval,
        canvasContext: tuval.getContext('2d')!,
        viewport: vp,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      } as unknown as Parameters<typeof s.render>[0]);
      cizim = r;
      await r.promise;
      if (!iptal) {
        setGorunum({ genislik: vp.width, yukseklik: vp.height, noktaya: (x, y) => vp.convertToViewportPoint(x, y) as [number, number] });
      }
    })().catch(e => {
      if (!iptal && (e as Error)?.name !== 'RenderingCancelledException') setHata((e as Error)?.message ?? String(e));
    });
    return () => {
      iptal = true;
      cizim?.cancel();
      void yukleme?.destroy();
    };
  }, [veri, sayfa]);

  return (
    <div className="pdf-sayfasi" ref={kapRef}>
      {hata && <p className="hata">Sayfa çizilemedi: {hata}</p>}
      <div className="pdf-tuval" style={gorunum ? { width: gorunum.genislik, height: gorunum.yukseklik } : undefined}>
        <canvas ref={tuvalRef} aria-label={`CV'nin ${sayfa}. sayfası`} />
        {gorunum &&
          satirlar.map(s => {
            if (!s.kutu) return null;
            const [x1, y1] = gorunum.noktaya(s.kutu.x, s.kutu.y + s.kutu.yukseklik);
            const [x2, y2] = gorunum.noktaya(s.kutu.x + s.kutu.genislik, s.kutu.y);
            return (
              <button
                key={s.no}
                type="button"
                className={`okuma-kutusu${secili === s.no ? ' secili' : ''}`}
                style={{ left: Math.min(x1, x2), top: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) }}
                onClick={() => onSec(s.no)}
                aria-label={`${s.no}. okunan satır: ${s.metin}`}
              >
                <span className="okuma-sirasi">{s.no}</span>
              </button>
            );
          })}
      </div>
    </div>
  );
}
