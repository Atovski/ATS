// Testlerin ortak yardımcıları. Üretim koduna girmez.
import { readFileSync } from 'node:fs';
import * as pdfjsLegacy from 'pdfjs-dist/legacy/build/pdf.mjs';
import { cvPdfUret, type CvDuzeni } from '../ornekler/ornekCv';
import { pdfOgeleriniCikar, type PdfjsKutuphanesi } from '../src/motor/pdf/cikar';
import type { PdfBelgesi } from '../src/motor/tipler';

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
