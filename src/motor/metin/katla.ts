// Katlama (folding) ve kelimelere ayırma. Tasarım §7.

const HARF_ESLEME: Record<string, string> = {
  İ: 'i', I: 'i', ı: 'i',
  ş: 's', Ş: 's',
  ğ: 'g', Ğ: 'g',
  ü: 'u', Ü: 'u',
  ö: 'o', Ö: 'o',
  ç: 'c', Ç: 'c',
  â: 'a', Â: 'a',
  î: 'i', Î: 'i',
  û: 'u', Û: 'u',
};

const BIRLESIK_ISARET = /\p{M}/u;

/**
 * Tek karakteri katlar. Birleşik işaretler (ör. ayrıştırılmış "ş" içindeki çengel, "İ"nin noktası)
 * silinir; Türkçe katlamada bu, harfin katlanmış hâliyle aynı sonucu verir.
 * Bitişik harfler (ﬁ, ﬂ, ﬃ) açılmaz: onları yalnız akıllı okuyucu açar.
 */
export function katlaKarakter(c: string): string {
  if (BIRLESIK_ISARET.test(c)) return '';
  return HARF_ESLEME[c] ?? c.toLowerCase();
}

/** "MÜŞTERİ Hizmetleri" → "musteri hizmetleri". */
export function katla(s: string): string {
  let sonuc = '';
  for (const c of s) sonuc += katlaKarakter(c);
  return sonuc;
}

/** Katlanmış metin ve her katlanmış karakterin orijinal metindeki konumu (sonunda metin uzunluğu). */
export function katlaHaritali(s: string): { katli: string; harita: number[] } {
  let katli = '';
  const harita: number[] = [];
  let i = 0;
  for (const c of s) {
    const k = katlaKarakter(c);
    for (let j = 0; j < k.length; j++) harita.push(i);
    katli += k;
    i += c.length;
  }
  harita.push(s.length);
  return { katli, harita };
}

export interface Kelime {
  /** Metindeki hâli. */
  ham: string;
  katli: string;
  /** Orijinal metindeki başlangıç (dahil) ve bitiş (hariç) konumu. */
  bas: number;
  son: number;
}

const KELIME = /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:\.[\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*[+#]*/gu;
const KESME = /['’ʼ]/;
const HARF_YA_DA_RAKAM = /[\p{L}\p{N}\p{M}]/u;

/**
 * Metni kelimelere ayırır. "node.js", "c++", "c#" tek kelimedir; "-" ve "/" ayırıcıdır.
 * Kesme işaretinden hemen sonra boşluksuz gelen parça ek sayılıp atlanır ("Excel'de" → "excel").
 */
export function kelimelere(metin: string): Kelime[] {
  const sonuc: Kelime[] = [];
  for (const m of metin.matchAll(KELIME)) {
    const bas = m.index;
    if (bas >= 2 && KESME.test(metin[bas - 1]) && HARF_YA_DA_RAKAM.test(metin[bas - 2])) continue;
    const ham = m[0];
    sonuc.push({ ham, katli: katla(ham), bas, son: bas + ham.length });
  }
  return sonuc;
}
