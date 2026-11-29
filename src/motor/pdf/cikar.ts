// pdf.js ile PDF'in metin katmanını çıkarır: her öğenin metni, konumu, puntosu ve dosya sırası.
// pdf.js dışarıdan verilir: tarayıcı tam paketi (çalışanıyla), testler Node'daki legacy derlemeyi.
import type { MetinOgesi, PdfBelgesi, PdfSayfasi } from '../tipler';

export type CvOkumaHatasiKodu = 'bos-dosya' | 'bozuk' | 'parolali' | 'desteklenmiyor';

export class CvOkumaHatasi extends Error {
  readonly kod: CvOkumaHatasiKodu;
  constructor(kod: CvOkumaHatasiKodu, ayrinti?: string) {
    super(ayrinti ? `${kod}: ${ayrinti}` : kod);
    this.name = 'CvOkumaHatasi';
    this.kod = kod;
  }
}

interface PdfjsMetinOgesi {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName: string;
}

interface PdfjsSayfa {
  getViewport(p: { scale: number }): { width: number; height: number };
  getTextContent(p?: { disableNormalization?: boolean; includeMarkedContent?: boolean }): Promise<{ items: unknown[] }>;
}

interface PdfjsBelge {
  numPages: number;
  getPage(no: number): Promise<PdfjsSayfa>;
}

/** Kullandığımız kadarıyla pdf.js. */
export interface PdfjsKutuphanesi {
  getDocument(p: { data: Uint8Array; isEvalSupported?: boolean; verbosity?: number }): { promise: Promise<PdfjsBelge>; destroy(): Promise<void> };
}

function metinOgesiMi(x: unknown): x is PdfjsMetinOgesi {
  return typeof x === 'object' && x !== null && 'str' in x && 'transform' in x;
}

export async function pdfOgeleriniCikar(veri: Uint8Array, pdfjs: PdfjsKutuphanesi): Promise<PdfBelgesi> {
  if (veri.byteLength === 0) throw new CvOkumaHatasi('bos-dosya');
  // pdf.js veriyi çalışana aktarırken arabelleği boşaltabilir; kopyasını veriyoruz.
  const yukleme = pdfjs.getDocument({ data: veri.slice(), isEvalSupported: false, verbosity: 0 });
  let belge: PdfjsBelge;
  try {
    belge = await yukleme.promise;
  } catch (hata) {
    await yukleme.destroy();
    const ad = (hata as { name?: string })?.name;
    if (ad === 'PasswordException') throw new CvOkumaHatasi('parolali');
    throw new CvOkumaHatasi('bozuk', (hata as Error)?.message);
  }
  try {
    const sayfalar: PdfSayfasi[] = [];
    let sira = 0;
    for (let no = 1; no <= belge.numPages; no++) {
      const sayfa = await belge.getPage(no);
      const { width, height } = sayfa.getViewport({ scale: 1 });
      const icerik = await sayfa.getTextContent({ disableNormalization: true, includeMarkedContent: false });
      const ogeler: MetinOgesi[] = [];
      for (const oge of icerik.items) {
        if (!metinOgesiMi(oge) || oge.str.trim() === '') continue;
        const t = oge.transform;
        const punto = Math.hypot(t[2], t[3]) || oge.height;
        ogeler.push({
          id: sira++,
          metin: oge.str,
          x: t[4],
          y: t[5],
          genislik: oge.width,
          yukseklik: oge.height || punto,
          punto,
          font: oge.fontName,
          sayfa: no,
        });
      }
      sayfalar.push({ no, genislik: width, yukseklik: height, ogeler });
    }
    return { sayfalar };
  } catch (hata) {
    throw new CvOkumaHatasi('bozuk', (hata as Error)?.message);
  } finally {
    await yukleme.destroy();
  }
}
