// "Örnekle dene" için hayali örnek CV'leri public/ornekler/ altına üretir.
// npm run dev ve npm run build öncesinde kendiliğinden çalışır.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CV_DUZENLERI, cvPdfUret } from '../ornekler/ornekCv';

const fontOku = (ad: string) =>
  new Uint8Array(readFileSync(new URL(`../node_modules/pdfjs-dist/standard_fonts/${ad}`, import.meta.url)));

const fontlar = { normal: fontOku('LiberationSans-Regular.ttf'), kalin: fontOku('LiberationSans-Bold.ttf') };
const hedef = new URL('../public/ornekler/', import.meta.url);
mkdirSync(hedef, { recursive: true });

for (const duzen of CV_DUZENLERI) {
  writeFileSync(new URL(`${duzen}.pdf`, hedef), await cvPdfUret(duzen, fontlar));
}
console.log(`Örnek CV'ler üretildi: ${CV_DUZENLERI.map(d => `${d}.pdf`).join(', ')}`);
