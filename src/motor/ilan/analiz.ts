// İlan metni → ilan analizi; kullanıcının düzeltmeleri üstüne uygulanır. Tasarım §6.4.
import type { IlanAnalizi, IlanDuzeltmeleri, Sart } from '../tipler';
import { katla } from '../metin/katla';
import { ustBilgiAyristir } from './ustBilgi';
import { cumlelereBol, ilanBolumBasligi, sartlariCikar } from './sartlar';
import { kelimeleriCikar, rolAilesiBul } from './kelimeler';

export const BOS_DUZELTME: IlanDuzeltmeleri = {
  silinenSartlar: [],
  eklenenSartlar: [],
  degisenSartlar: {},
  eklenenKelimeler: [],
  silinenKelimeler: [],
};

export function ilanAnalizEt(metin: string): IlanAnalizi {
  const { ust, istatistikler, aciklama, dil } = ustBilgiAyristir(metin);
  if (ust.unvan && ilanBolumBasligi(ust.unvan)) ust.unvan = null;
  const cumleler = cumlelereBol(aciklama);
  const sartlar = sartlariCikar(cumleler, ust);
  const { rolAilesi, alanAilesi, rolNedeni } = rolAilesiBul(ust.unvan ?? '', aciklama);
  const { kelimeler, sozlukDisi } = kelimeleriCikar(cumleler, ust, sartlar);
  return { ust, istatistikler, dil, aciklama, rolAilesi, alanAilesi, rolNedeni, sartlar, kelimeler, sozlukDisi };
}

export function duzeltmeleriUygula(a: IlanAnalizi, d: IlanDuzeltmeleri): IlanAnalizi {
  const sartlar: Sart[] = a.sartlar
    .filter(s => !d.silinenSartlar.includes(s.id))
    .map(s => (d.degisenSartlar[s.id] ? ({ ...s, ...d.degisenSartlar[s.id], kullaniciDuzeltti: true } as Sart) : s));
  for (const s of d.eklenenSartlar) sartlar.push({ ...s, kullaniciDuzeltti: true });
  const silinen = new Set(d.silinenKelimeler.map(k => katla(k)));
  const kelimeler = a.kelimeler.filter(k => !silinen.has(katla(k.terim)));
  for (const terim of d.eklenenKelimeler) {
    if (!kelimeler.some(k => katla(k.terim) === katla(terim))) kelimeler.push({ terim, agirlik: 2, kaynak: 'kullanici', kaynakCumle: null });
  }
  return { ...a, sartlar, kelimeler };
}
