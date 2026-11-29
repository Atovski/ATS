// pdf.js ve CV okuyucuyu ilk kullanımda yükler (ilk açılış hızlı kalsın diye ayrı parçalar).
// Çalışan dosyası uygulamanın kendi paketinden gelir; dışarıya istek gitmez.
import type { PdfjsKutuphanesi } from '../motor/pdf/cikar';
import type { CvOkuma } from '../motor/cvOku';

type Pdfjs = typeof import('pdfjs-dist');
let yukleme: Promise<Pdfjs> | null = null;

export function pdfjsYukle(): Promise<Pdfjs> {
  yukleme ??= (async () => {
    const [pdfjs, isci] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
    pdfjs.GlobalWorkerOptions.workerSrc = isci.default;
    return pdfjs;
  })();
  return yukleme;
}

export async function tarayicidaCvOku(dosya: { ad: string; veri: Uint8Array }): Promise<CvOkuma> {
  const [pdfjs, { cvOku }] = await Promise.all([pdfjsYukle(), import('../motor/cvOku')]);
  return cvOku(dosya, pdfjs as unknown as PdfjsKutuphanesi);
}
