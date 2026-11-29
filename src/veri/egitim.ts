// Eğitim dereceleri ve kalıpları (katlanmış). Sadece "Üniversitesi" yazması derece bildirmez:
// ön lisans da olabilir, lisans da. Bu yüzden okul adı tek başına derece sayılmaz.
import type { EgitimDerecesi } from '../motor/tipler';
import { katla } from '../motor/metin/katla';

export const DERECE_SIRASI: EgitimDerecesi[] = ['lise', 'on-lisans', 'lisans', 'yuksek-lisans', 'doktora'];

export const DERECE_ADLARI: Record<EgitimDerecesi, string> = {
  lise: 'Lise',
  'on-lisans': 'Ön lisans',
  lisans: 'Lisans',
  'yuksek-lisans': 'Yüksek lisans',
  doktora: 'Doktora',
};

/** Kontrol sırası önemli: "yüksek lisans" ve "ön lisans", "lisans"tan önce denenir. */
const KALIPLAR: { derece: EgitimDerecesi; kaliplar: string[] }[] = [
  { derece: 'doktora', kaliplar: ['doktora', 'phd', 'ph d', 'doctorate', 'doctoral'] },
  { derece: 'yuksek-lisans', kaliplar: ['yuksek lisans', 'yukseklisans', 'master', 'masters', 'mba', 'msc', 'm sc'] },
  { derece: 'on-lisans', kaliplar: ['on lisans', 'onlisans', 'associate degree', 'associate', 'meslek yuksekokulu', 'myo', '2 yillik', 'iki yillik'] },
  { derece: 'lisans', kaliplar: ['lisans', 'bachelor', 'bachelors', 'bsc', 'b sc', 'undergraduate', 'university degree', 'college degree', 'universite mezunu', 'universitelerin', '4 yillik', 'dort yillik'] },
  { derece: 'lise', kaliplar: ['lise', 'lisesi', 'high school', 'secondary school'] },
];

const DESENLER = KALIPLAR.map(k => ({
  derece: k.derece,
  desenler: k.kaliplar.map(x => new RegExp(`(?<![a-z])${x.replace(/ /g, '\\s+')}(?![a-z])`)),
}));

const hazirla = (metin: string) => katla(metin).replace(/[.'’]/g, ' ').replace(/\s+/g, ' ');

/** Metinde geçen en yüksek öncelikli (kontrol sırasına göre ilk) derece. */
export function dereceBul(metin: string): EgitimDerecesi | null {
  const k = hazirla(metin);
  return DESENLER.find(d => d.desenler.some(x => x.test(k)))?.derece ?? null;
}

/** Metinde geçen bütün dereceler (ilan şartında "lisans veya ön lisans" gibi). */
export function dereceleriBul(metin: string): EgitimDerecesi[] {
  let k = hazirla(metin);
  const bulunan: EgitimDerecesi[] = [];
  for (const d of DESENLER) {
    let var_ = false;
    for (const x of d.desenler) {
      if (x.test(k)) {
        var_ = true;
        k = k.replace(new RegExp(x.source, 'g'), ' ');
      }
    }
    if (var_) bulunan.push(d.derece);
  }
  return bulunan;
}
