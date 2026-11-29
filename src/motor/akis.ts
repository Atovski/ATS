// Girdiler → bütün sonuçlar. Saf ve senkron: CV okuması (asenkron) önceden yapılmış olarak gelir.
// Aynı girdiler ve aynı "bugün" her zaman aynı sonucu verir (tasarım §2, hedef 9).
import type { AdayBilgileri, AdayKaydi, BilgiFarki, CvBilgileri, IlanAnalizi, IlanDuzeltmeleri, Kapi1Sonucu, Kapi3Sonucu, Okuyucu, Rapor } from './tipler';
import type { CvOkuma } from './cvOku';
import { adayKaydiOlustur } from './cv/kayit';
import { duzeltmeleriUygula, ilanAnalizEt } from './ilan/analiz';
import { cvdenBilgiler, etkinBilgiler } from './bilgiler';
import { kapi1 } from './kapilar/kapi1';
import { kapi3 } from './kapilar/kapi3';
import { raporOlustur } from './rapor/rapor';

export interface Girdiler {
  cv: CvOkuma | null;
  ilanMetni: string;
  kullaniciBilgileri: Partial<AdayBilgileri>;
  ilanDuzeltmeleri: IlanDuzeltmeleri;
  seciliOkuyucu: Okuyucu;
}

export interface Sonuclar {
  kayitlar: { basit: AdayKaydi; satir?: AdayKaydi; akilli: AdayKaydi } | null;
  ilan: IlanAnalizi | null;
  cvBilgileri: CvBilgileri | null;
  bilgiler: { bilgiler: AdayBilgileri; farklar: BilgiFarki[] } | null;
  kapi1: Kapi1Sonucu | null;
  kapi3: Kapi3Sonucu | null;
  rapor: Rapor | null;
}

export function akisiCalistir(g: Girdiler, bugun: Date): Sonuclar {
  const ilan = g.ilanMetni.trim() ? duzeltmeleriUygula(ilanAnalizEt(g.ilanMetni), g.ilanDuzeltmeleri) : null;
  const kayitlar = g.cv
    ? {
        basit: adayKaydiOlustur(g.cv.okumalar.basit, bugun),
        ...(g.cv.okumalar.satir ? { satir: adayKaydiOlustur(g.cv.okumalar.satir, bugun) } : {}),
        akilli: adayKaydiOlustur(g.cv.okumalar.akilli, bugun),
      }
    : null;
  if (!g.cv || !ilan || !kayitlar) {
    return { kayitlar, ilan, cvBilgileri: null, bilgiler: null, kapi1: null, kapi3: null, rapor: null };
  }
  const cvBilgileri = cvdenBilgiler(kayitlar.akilli, ilan, bugun);
  const bilgiler = etkinBilgiler(cvBilgileri, g.kullaniciBilgileri, kayitlar.akilli, bugun);
  const k1 = kapi1(ilan, bilgiler.bilgiler, cvBilgileri);
  const okuma = g.cv.okumalar[g.seciliOkuyucu] ?? g.cv.okumalar.akilli;
  const k3 = kapi3(ilan, okuma, kayitlar, bilgiler.bilgiler, cvBilgileri, k1);
  const rapor = raporOlustur({ ilan, kapi1: k1, kapi3: k3, uyarilar: g.cv.uyarilar, kayit: kayitlar.akilli });
  return { kayitlar, ilan, cvBilgileri, bilgiler, kapi1: k1, kapi3: k3, rapor };
}
