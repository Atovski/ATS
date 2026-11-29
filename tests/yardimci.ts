// Testlerin ortak yardımcıları. Üretim koduna girmez.
import { readFileSync } from 'node:fs';
import * as pdfjsLegacy from 'pdfjs-dist/legacy/build/pdf.mjs';
import { cvPdfUret, type CvDuzeni } from '../ornekler/ornekCv';
import { pdfOgeleriniCikar, type PdfjsKutuphanesi } from '../src/motor/pdf/cikar';
import { ORNEK_ILANLAR } from '../src/veri/ornekIlanlar';
import type { AdayKaydi, MetinOgesi, OkumaSonucu, OkunanSatir, Okuyucu, PdfBelgesi } from '../src/motor/tipler';
import { akilliOku, basitOku } from '../src/motor/pdf/okuyucular';
import { adayKaydiOlustur } from '../src/motor/cv/kayit';

export const pdfjs = pdfjsLegacy as unknown as PdfjsKutuphanesi;

const fontOku = (ad: string) =>
  new Uint8Array(readFileSync(new URL(`../node_modules/pdfjs-dist/standard_fonts/${ad}`, import.meta.url)));

export const fontlar = { normal: fontOku('LiberationSans-Regular.ttf'), kalin: fontOku('LiberationSans-Bold.ttf') };

export const BUGUN = new Date('2026-11-27T12:00:00Z');

const belgeOnbellegi = new Map<CvDuzeni, Promise<PdfBelgesi>>();

/** Örnek CV'yi üretip pdf.js ile okur (aynı test dosyasında bir kez). */
export function ornekBelge(duzen: CvDuzeni): Promise<PdfBelgesi> {
  let belge = belgeOnbellegi.get(duzen);
  if (!belge) {
    belge = cvPdfUret(duzen, fontlar).then(veri => pdfOgeleriniCikar(veri, pdfjs));
    belgeOnbellegi.set(duzen, belge);
  }
  return belge;
}

/** Sentetik metin öğesi: genişlik ≈ harf sayısı × punto × 0,5. Kimlikler belge() içinde verilir. */
export function oge(metin: string, x: number, y: number, punto = 10, sayfa = 1): MetinOgesi {
  return { id: -1, metin, x, y, genislik: metin.length * punto * 0.5, yukseklik: punto, punto, font: 'f', sayfa };
}

/** Öğeleri verilen sırayla (dosya sırası) sayfalara dağıtır. A4 boyutu. */
export function belge(ogeler: MetinOgesi[], sayfaSayisi = 1): PdfBelgesi {
  const sayfalar = Array.from({ length: sayfaSayisi }, (_, i) => ({ no: i + 1, genislik: 595, yukseklik: 842, ogeler: [] as MetinOgesi[] }));
  ogeler.forEach((o, id) => sayfalar[o.sayfa - 1].ogeler.push({ ...o, id }));
  return { sayfalar };
}

/** Metin satırlarından kutusuz okuma satırları. */
export function satirlar(metinler: string[]): OkunanSatir[] {
  return metinler.map((metin, i) => ({ no: i + 1, metin, sayfa: 1, ogeIdleri: [] }));
}

/** Metin satırlarından kutusuz bir okuma sonucu. */
export function okuma(metinler: string[], okuyucu: Okuyucu = 'akilli'): OkumaSonucu {
  return { okuyucu, satirlar: satirlar(metinler), metin: metinler.join('\n'), sayfaSayisi: 1, sutunluSayfalar: [] };
}

/** Örnek ilanın metni. */
export function ilanMetni(id: string): string {
  const ilan = ORNEK_ILANLAR.find(i => i.id === id);
  if (!ilan) throw new Error(`örnek ilan yok: ${id}`);
  return ilan.metin;
}

/** Canva benzeri örnek CV'nin aday kaydı. */
export async function ornekKayit(okuyucu: 'basit' | 'akilli' = 'akilli'): Promise<AdayKaydi> {
  const b = await ornekBelge('canva-benzeri');
  return adayKaydiOlustur(okuyucu === 'akilli' ? akilliOku(b) : basitOku(b), BUGUN);
}
