// Üç eşleştirici (tasarım §7):
//  1. Alt dizgi: en saf yöntem; yalnız "yanlış eşleşme"yi göstermek için.
//  2. Birebir: katlanmış kelime dizileri; eski tip ATS.
//  3. Akıllı: birebir + eş anlamlılar + Türkçe ↔ İngilizce + hafif ek ayıklama.
import type { Aralik } from '../tipler';
import { katla, katlaHaritali, kelimelere, type Kelime } from './katla';
import { kokBul } from './kok';
import { esAnlamGrubu, grupDili } from '../../veri/esAnlamlilar';

export type EslesmeTuru = 'birebir' | 'es-anlamli' | 'ceviri' | 'ek' | 'yanlis' | 'yok';

export interface EslesmeSonucu {
  tur: EslesmeTuru;
  /** CV'de bulunan metin (yanlış eşleşmede içinde geçtiği kelime). */
  bulunan: string | null;
  konumlar: Aralik[];
  neden: string;
}

/** Katlanmış metinde katlanmış terimi kelime sınırına bakmadan arar. */
export function altDizgiBul(metin: string, terim: string): Aralik[] {
  const t = katla(terim).trim();
  if (!t) return [];
  const { katli, harita } = katlaHaritali(metin);
  const sonuc: Aralik[] = [];
  let i = katli.indexOf(t);
  while (i >= 0) {
    sonuc.push({ bas: harita[i], son: harita[i + t.length] });
    i = katli.indexOf(t, i + t.length);
  }
  return sonuc;
}

function diziAra(samanlik: string[], igne: string[]): number[] {
  const bulunan: number[] = [];
  if (igne.length === 0) return bulunan;
  for (let i = 0; i + igne.length <= samanlik.length; i++) {
    let tamam = true;
    for (let j = 0; j < igne.length; j++) {
      if (samanlik[i + j] !== igne[j]) { tamam = false; break; }
    }
    if (tamam) bulunan.push(i);
  }
  return bulunan;
}

function araliklar(kelimeler: Kelime[], baslangiclar: number[], uzunluk: number): Aralik[] {
  return baslangiclar.map(i => ({ bas: kelimeler[i].bas, son: kelimeler[i + uzunluk - 1].son }));
}

/** Terimin katlanmış kelime dizisini metnin kelime dizisinde ardışık olarak arar. */
export function birebirBul(kelimeler: Kelime[], terim: string): Aralik[] {
  const igne = kelimelere(terim).map(k => k.katli);
  return araliklar(kelimeler, diziAra(kelimeler.map(k => k.katli), igne), igne.length);
}

/** Terimi ve eş anlam grubundaki ifadeleri, iki tarafı ek ayıklamadan geçirerek arar. */
export function akilliBul(kelimeler: Kelime[], terim: string): EslesmeSonucu | null {
  const grup = esAnlamGrubu(terim);
  const terimDili = grup ? grupDili(grup, terim) : null;
  const terimKatli = katla(terim).replace(/[-\s]+/g, ' ').trim();
  const adaylar: { ifade: string; dil: 'tr' | 'en' | null }[] = [{ ifade: terim, dil: terimDili }];
  if (grup) {
    const ayniDil = terimDili === 'tr' ? grup.tr : grup.en;
    const obur = terimDili === 'tr' ? grup.en : grup.tr;
    for (const ifade of ayniDil) adaylar.push({ ifade, dil: terimDili });
    for (const ifade of obur) adaylar.push({ ifade, dil: terimDili === 'tr' ? 'en' : 'tr' });
  }
  const kokler = kelimeler.map(k => kokBul(k.katli));
  const denenen = new Set<string>();
  for (const aday of adaylar) {
    const anahtar = katla(aday.ifade).replace(/[-\s]+/g, ' ').trim();
    if (denenen.has(anahtar)) continue;
    denenen.add(anahtar);
    const igne = kelimelere(aday.ifade).map(k => kokBul(k.katli));
    const baslangiclar = diziAra(kokler, igne);
    if (baslangiclar.length === 0) continue;
    const konumlar = araliklar(kelimeler, baslangiclar, igne.length);
    const ilk = baslangiclar[0];
    const bulunan = kelimeler.slice(ilk, ilk + igne.length).map(k => k.ham).join(' ');
    if (anahtar === terimKatli) {
      return { tur: 'ek', bulunan, konumlar, neden: `"${terim}" CV'de ekli hâliyle geçiyor ("${bulunan}"). Eski tip ATS'ler bunu bulamaz.` };
    }
    if (terimDili && aday.dil && aday.dil !== terimDili) {
      return { tur: 'ceviri', bulunan, konumlar, neden: `"${terim}" CV'de öbür dildeki karşılığıyla geçiyor ("${bulunan}"). Eski tip ATS'ler bunu bulamaz.` };
    }
    return { tur: 'es-anlamli', bulunan, konumlar, neden: `"${terim}" yerine eş anlamlısı "${bulunan}" geçiyor. Eski tip ATS'ler bunu bulamaz.` };
  }
  return null;
}

/** Öncelik: birebir → akıllı → (alt dizgi bulduysa) yanlış eşleşme → yok. */
export function eslestir(metin: string, terim: string, kelimeler?: Kelime[]): EslesmeSonucu {
  const k = kelimeler ?? kelimelere(metin);
  const birebir = birebirBul(k, terim);
  if (birebir.length > 0) {
    return { tur: 'birebir', bulunan: metin.slice(birebir[0].bas, birebir[0].son), konumlar: birebir, neden: `"${terim}" CV'de aynen geçiyor.` };
  }
  const akilli = akilliBul(k, terim);
  if (akilli) return akilli;
  const parcalar = altDizgiBul(metin, terim);
  if (parcalar.length > 0) {
    const ilk = parcalar[0];
    const icindeki = k.find(x => x.bas <= ilk.bas && x.son >= ilk.son)?.ham ?? metin.slice(ilk.bas, ilk.son);
    return {
      tur: 'yanlis',
      bulunan: icindeki,
      konumlar: parcalar,
      neden: `"${terim}" sadece "${icindeki}" kelimesinin içinde geçiyor; eski tip arama bunu eşleşme sanar ama aslında yok.`,
    };
  }
  return { tur: 'yok', bulunan: null, konumlar: [], neden: `"${terim}" CV'de yok. Yaptıysan, CV'ne bu kelimeyle yaz.` };
}

/** Terimin yalnız kendisini (eş anlamlısız) birebir ya da ek ayıklayarak arar. */
export function kendisiBul(kelimeler: Kelime[], terim: string): { tur: 'birebir' | 'ek'; konumlar: Aralik[] } | null {
  const birebir = birebirBul(kelimeler, terim);
  if (birebir.length > 0) return { tur: 'birebir', konumlar: birebir };
  const igne = kelimelere(terim).map(k => kokBul(k.katli));
  const baslangiclar = diziAra(kelimeler.map(k => kokBul(k.katli)), igne);
  return baslangiclar.length > 0 ? { tur: 'ek', konumlar: araliklar(kelimeler, baslangiclar, igne.length) } : null;
}
