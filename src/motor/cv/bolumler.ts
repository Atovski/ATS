// Okunan metni bölümlere ayırır. Bir başlıktan sonraki satırlar o bölüme aittir; başlıkları art arda
// okunan bir CV'de bölümler boş kalır ve içerik son başlığa yığılır (bu da bir bulgudur). Tasarım §6.2.
import type { Bolum, BolumTuru, OkunanSatir } from '../tipler';
import { BOLUM_BASLIKLARI } from '../../veri/bolumBasliklari';
import { katla } from '../metin/katla';

const EN_COK_KELIME = 4;

const SOZLUK = new Map<string, BolumTuru>();
for (const [tur, ifadeler] of Object.entries(BOLUM_BASLIKLARI) as [BolumTuru, string[]][]) {
  for (const ifade of ifadeler) SOZLUK.set(ifade, tur);
}

export function baslikTuru(satir: string): BolumTuru | null {
  const temiz = katla(satir)
    .replace(/[:：.•·|\-–—_*#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!temiz || temiz.split(' ').length > EN_COK_KELIME) return null;
  return SOZLUK.get(temiz) ?? null;
}

export function bolumlereAyir(satirlar: OkunanSatir[]): Bolum[] {
  const bolumler: Bolum[] = [{ tur: 'baslangic', baslik: null, satirlar: [] }];
  for (const s of satirlar) {
    const tur = baslikTuru(s.metin);
    if (tur) bolumler.push({ tur, baslik: s.metin, satirlar: [] });
    else bolumler[bolumler.length - 1].satirlar.push(s);
  }
  return bolumler;
}
