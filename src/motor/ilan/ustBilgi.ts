// LinkedIn ilan sayfası metninden üst bilgi, başvuran istatistikleri ve temiz açıklama. Tasarım §6.4.
import type { BasvuruSayisi, CalismaModeli, IlanIstatistik, IlanUstBilgi } from '../tipler';
import {
  ACIKLAMA_BASI,
  ACIKLAMA_SONU,
  BASVURU_AZ,
  BASVURU_FAZLA,
  BASVURU_KESIN,
  CALISMA_TIPI,
  CERCEVE_SATIRI,
  ISTATISTIK_ADLARI,
  KIDEM,
  KOLAY_BASVURU,
  MODEL_KALIPLARI,
  YAS_EN,
  YAS_GUN,
  YAS_TR,
} from '../../veri/linkedinKaliplari';
import { sehirBul } from '../../veri/sehirler';
import { katla, kelimelere } from '../metin/katla';

const TR_KELIMELER = new Set(['ve', 'ile', 'icin', 'bir', 'bu', 'olarak', 'olan', 'veya', 'gibi', 'daha', 'cok', 'en', 'az', 'tercihen', 'sahip', 'bilen', 'mezun', 'deneyimli', 'yil', 'ariyoruz', 'calisma', 'olmak', 'ekibimize', 'uygun', 'musteri', 'deneyimi', 'tecrubesi', 'iyi', 'derecede', 'icinde', 'ise', 'her']);
const EN_KELIMELER = new Set(['the', 'and', 'of', 'to', 'a', 'in', 'with', 'for', 'you', 'our', 'is', 'are', 'will', 'be', 'as', 'or', 'experience', 'years', 'team', 'we', 'your', 'an', 'on', 'at', 'this', 'who', 'skills']);

function dilSay(metin: string): { tr: number; en: number } {
  let tr = 0;
  let en = 0;
  for (const k of kelimelere(metin)) {
    if (TR_KELIMELER.has(k.katli)) tr++;
    if (EN_KELIMELER.has(k.katli)) en++;
  }
  return { tr, en };
}

/** Metnin dili: Türkçe ve İngilizce sık kelimelerin oranına göre. */
export function metinDili(metin: string): 'tr' | 'en' | 'karisik' {
  const { tr, en } = dilSay(metin);
  if (tr + en === 0) return 'karisik';
  const oran = tr / (tr + en);
  return oran >= 0.65 ? 'tr' : oran <= 0.35 ? 'en' : 'karisik';
}

const SIRKET_BASLIGI = /^(about the company|şirket hakkında)$/i;
const SIRKET_KARTI = /(followers|employees|takipçi|çalışan|on linkedin|^follow$|^takip et$)/i;

/** Açıklamanın bittiği satır. "About the company" yalnız ardından şirket kartı geliyorsa sondur; yoksa ilanın kendi başlığıdır. */
function aciklamaSonu(govde: string[]): number {
  for (let i = 0; i < govde.length; i++) {
    if (!ACIKLAMA_SONU.test(govde[i])) continue;
    if (SIRKET_BASLIGI.test(govde[i])) {
      const sonraki = govde.slice(i + 1).filter(Boolean).slice(0, 4);
      if (!sonraki.some(s => SIRKET_KARTI.test(s))) continue;
    }
    return i;
  }
  return -1;
}

const META = /(\bago\b|önce|\d[\d,.]*\s+applicants?|among the first|başvuru)/i;
const sayi = (s: string) => Number(s.replace(/[,.]/g, ''));

function yasBul(s: string): number | null {
  const m = s.match(YAS_EN) ?? s.match(YAS_TR);
  return m ? Number(m[1]) * YAS_GUN[m[2].toLowerCase()] : null;
}

function basvuruBul(s: string): BasvuruSayisi {
  let m = s.match(BASVURU_FAZLA);
  if (m) return { tur: 'fazla', alt: sayi(m[1] ?? m[2]) };
  m = s.match(BASVURU_AZ);
  if (m) return { tur: 'az', ust: sayi(m[1] ?? m[2]) };
  m = s.match(BASVURU_KESIN);
  if (m) return { tur: 'kesin', sayi: sayi(m[1]) };
  return null;
}

function istatistikleriBul(satirlar: string[]): IlanIstatistik[] {
  const sonuc: IlanIstatistik[] = [];
  satirlar.forEach((s, i) => {
    const m = s.match(/^(?:(\d{1,3})\s*%|%\s*(\d{1,3}))(?:\s+(.+))?$/);
    if (!m) return;
    const yuzde = Number(m[1] ?? m[2]);
    const etiket = m[3] ?? satirlar.slice(i + 1, i + 4).find(x => x.trim()) ?? '';
    if (!etiket) return;
    const ad = ISTATISTIK_ADLARI.find(x => x.desen.test(etiket))?.ad ?? katla(etiket).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    sonuc.push({ ad, yuzde, ham: `%${yuzde} ${etiket}` });
  });
  return sonuc;
}

export function ustBilgiAyristir(metin: string): { ust: IlanUstBilgi; istatistikler: IlanIstatistik[]; aciklama: string; dil: 'tr' | 'en' } {
  const satirlar = metin.split(/\r?\n/).map(s => s.trim());
  const basIdx = satirlar.findIndex(s => ACIKLAMA_BASI.test(s));
  const ustKisim = (basIdx >= 0 ? satirlar.slice(0, basIdx) : satirlar.slice(0, 12)).filter(Boolean);
  const cercevesiz = (s: string) => !CERCEVE_SATIRI.test(s);

  const metaIdx = ustKisim.findIndex(s => s.includes('·') && META.test(s) && !/promoted|reviewing|inceliyor/i.test(s));
  let unvan: string | null = null;
  let sirket: string | null = null;
  let konum: string | null = null;
  let yasGun: number | null = null;
  let basvuru: BasvuruSayisi = null;
  if (metaIdx >= 0) {
    const once = ustKisim.slice(0, metaIdx).filter(cercevesiz);
    unvan = once[once.length - 1] ?? null;
    sirket = once[once.length - 2] ?? null;
    const meta = ustKisim[metaIdx];
    konum = meta.split('·')[0].trim() || null;
    yasGun = yasBul(meta);
    basvuru = basvuruBul(meta);
  } else {
    unvan = ustKisim.find(cercevesiz) ?? null;
  }

  const ustMetin = ustKisim.join('\n');
  const model: CalismaModeli | null = MODEL_KALIPLARI.find(k => ustKisim.some(s => !s.includes('·') && k.desen.test(s)))?.model ?? null;
  const govde = basIdx >= 0 ? satirlar.slice(basIdx + 1) : satirlar;
  const sonIdx = aciklamaSonu(govde);
  const aciklama = (sonIdx >= 0 ? govde.slice(0, sonIdx) : govde)
    .filter(cercevesiz)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const { tr, en } = dilSay(aciklama);

  return {
    ust: {
      unvan,
      sirket,
      konum,
      sehir: konum ? sehirBul(konum)?.ad ?? null : null,
      model,
      calismaTipi: ustMetin.match(CALISMA_TIPI)?.[1] ?? null,
      kidem: ustMetin.match(KIDEM)?.[1] ?? null,
      yasGun,
      basvuru,
      kolayBasvuru: ustKisim.some(s => KOLAY_BASVURU.test(s)),
    },
    istatistikler: istatistikleriBul(satirlar),
    aciklama,
    dil: tr > en ? 'tr' : 'en',
  };
}
