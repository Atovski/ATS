// Aday kaydının alanları: isim, iletişim, özet, işler, eğitim, beceriler, diller, ehliyet, askerlik.
// Her alan hangi okuyucunun hangi satırlarından, hangi kuralla bulunduğunu taşır. Tasarım §6.2.
import type { Alan, AskerlikDurumu, Bolum, BolumTuru, DilBilgisi, Egitim, Is, OkumaSonucu, OkunanSatir, Okuyucu } from '../tipler';
import { EPOSTA, LINKEDIN_URL, TELEFON } from '../../veri/desenler';
import { dilleriBul, seviyeEsle } from '../../veri/dilSeviyeleri';
import { dereceBul } from '../../veri/egitim';
import { sehirBul } from '../../veri/sehirler';
import { katla } from '../metin/katla';
import { baslikTuru } from './bolumler';
import { tarihAraligiBul, tekTarihBul } from './tarih';

const OKUYUCU_EKI: Record<Okuyucu, string> = { basit: 'basit okuyucu', satir: 'satır okuyucu', akilli: 'akıllı okuyucu' };
const MADDE = /^[•\-–—*▪●◦‣·]\s*/;

const bos = <T>(): Alan<T> => ({ deger: null, guven: 'dusuk' });
const kaynak = (okuma: OkumaSonucu, satirlar: number[], kural: string) => ({ okuyucu: okuma.okuyucu, satirlar, kural });
const bolumBul = (bolumler: Bolum[], tur: BolumTuru) => bolumler.find(b => b.tur === tur);
const temizle = (s: string) => s.replace(/^[\s|·•,–—\-:]+|[\s|·•,–—\-:]+$/g, '').replace(/\s+/g, ' ');

// ---- İsim ----

export function isimBul(okuma: OkumaSonucu, _bolumler: Bolum[]): Alan<string> {
  const satirlar = okuma.satirlar.filter(s => s.metin.trim());
  if (satirlar.length === 0) return bos();
  if (okuma.okuyucu === 'basit') {
    const s = satirlar[0];
    return { deger: s.metin, kaynak: kaynak(okuma, [s.no], 'ilk boş olmayan satır (basit okuyucu)'), guven: 'dusuk' };
  }
  const uygun = (s: OkunanSatir) =>
    !baslikTuru(s.metin) && !EPOSTA.test(s.metin) && !/\d{3}/.test(s.metin) && !/linkedin|www\.|https?:/i.test(s.metin) && s.metin.length <= 60;
  const kutulu = satirlar.filter(s => s.kutu && s.sayfa === 1);
  if (kutulu.length > 0) {
    const ust = Math.max(...kutulu.map(s => s.kutu!.y + s.kutu!.yukseklik));
    const alt = Math.min(...kutulu.map(s => s.kutu!.y));
    const sinir = ust - 0.25 * (ust - alt);
    const adaylar = kutulu.filter(s => s.kutu!.y + s.kutu!.yukseklik >= sinir && uygun(s));
    if (adaylar.length > 0) {
      const en = adaylar.reduce((a, b) => ((b.punto ?? 0) > (a.punto ?? 0) ? b : a));
      return {
        deger: en.metin,
        kaynak: kaynak(okuma, [en.no], `ilk sayfanın üst %25'indeki en büyük puntolu, başlık olmayan satır (${OKUYUCU_EKI[okuma.okuyucu]})`),
        guven: 'orta',
      };
    }
  }
  const ilk = satirlar.find(uygun);
  if (!ilk) return bos();
  return { deger: ilk.metin, kaynak: kaynak(okuma, [ilk.no], `başlık olmayan, e-posta ve rakam içermeyen ilk satır (${OKUYUCU_EKI[okuma.okuyucu]})`), guven: 'dusuk' };
}

// ---- İletişim ve özet ----

function ilkEslesme(okuma: OkumaSonucu, desen: RegExp, kural: string): Alan<string> {
  for (const s of okuma.satirlar) {
    const m = s.metin.match(desen);
    if (m) return { deger: m[0].trim(), kaynak: kaynak(okuma, [s.no], kural), guven: 'yuksek' };
  }
  return bos();
}

/** isimSatiri: isim olarak seçilen satır; şehir orada aranmaz ("MEHMET AYDIN" → şehir Aydın değil). */
export function iletisimBul(okuma: OkumaSonucu, bolumler: Bolum[], isimSatiri?: number) {
  const iletisimSatirlari = [
    ...(['baslangic', 'iletisim', 'kisisel'] as const).flatMap(t => bolumler.filter(b => b.tur === t).flatMap(b => b.satirlar)),
    ...okuma.satirlar.slice(0, 8),
  ].filter(s => s.no !== isimSatiri);
  let sehir: Alan<string> = bos();
  for (const s of iletisimSatirlari) {
    const bulunan = sehirBul(s.metin);
    if (bulunan) {
      sehir = { deger: bulunan.ad, kaynak: kaynak(okuma, [s.no], 'iletişim kısmında geçen ilk şehir adı'), guven: 'orta' };
      break;
    }
  }
  return {
    eposta: ilkEslesme(okuma, EPOSTA, 'e-posta deseni, ilk eşleşme'),
    telefon: ilkEslesme(okuma, TELEFON, 'telefon deseni, ilk eşleşme'),
    linkedin: ilkEslesme(okuma, LINKEDIN_URL, 'linkedin.com/in/ adresi'),
    sehir,
  };
}

export function ozetBul(okuma: OkumaSonucu, bolumler: Bolum[]): Alan<string> {
  const b = bolumBul(bolumler, 'ozet');
  if (!b || b.satirlar.length === 0) return bos();
  return { deger: b.satirlar.map(s => s.metin).join(' '), kaynak: kaynak(okuma, b.satirlar.map(s => s.no), `"${b.baslik}" başlığından sonraki satırlar`), guven: 'orta' };
}

// ---- İşler ----

/** Unvan ya da şirket olabilecek kısa satır (uzun ve noktayla biten cümle değil). */
function unvanOlabilir(metin: string): boolean {
  const kelimeler = metin.trim().split(/\s+/).length;
  return kelimeler <= 8 && !(kelimeler >= 5 && /[.;,]$/.test(metin.trim())) && !MADDE.test(metin);
}

function unvanSirketAyir(metin: string): { unvan: string; sirket: string | null } {
  const m = metin.match(/\s+(?:\||at|–|—|-|·|@)\s+/i);
  if (!m || m.index === undefined) {
    // "Unvan, Şirket" biçimi: tek virgül varsa iki parçaya ayır.
    const parcalar = metin.split(/,\s+/);
    if (parcalar.length === 2 && parcalar[0].trim() && parcalar[1].trim()) return { unvan: temizle(parcalar[0]), sirket: temizle(parcalar[1]) };
    return { unvan: metin, sirket: null };
  }
  return { unvan: temizle(metin.slice(0, m.index)), sirket: temizle(metin.slice(m.index + m[0].length)) || null };
}

export function isleriCikar(okuma: OkumaSonucu, bolumler: Bolum[]): Is[] {
  void okuma;
  const bolum = bolumBul(bolumler, 'deneyim');
  if (!bolum || bolum.satirlar.length === 0) return [];
  const satirlar = bolum.satirlar;
  const tarihler = satirlar.map(s => tarihAraligiBul(s.metin));
  const turler = satirlar.map((s, i) => (tarihler[i] ? 'capa' : MADDE.test(s.metin) ? 'madde' : 'duz'));
  const capalar = turler.flatMap((t, i) => (t === 'capa' ? [i] : []));
  const sahiplenilen = new Set<number>();

  // 1. tur: her tarih çapası bir iş; unvan çapa satırından ya da (tarih tek başınaysa) önceki satırlardan.
  const isler: Is[] = capalar.map((ci, k) => {
    const s = satirlar[ci];
    const t = tarihler[ci]!;
    let unvan: string | null = temizle(s.metin.slice(0, t.konum.bas) + ' ' + s.metin.slice(t.konum.son)) || null;
    let sirket: string | null = null;
    const kullanilan = [s.no];
    if (!unvan) {
      const onceki = k > 0 ? capalar[k - 1] : -1;
      const adaylar: number[] = [];
      for (let i = ci - 1; i > onceki && adaylar.length < 2; i--) {
        if (turler[i] !== 'duz' || sahiplenilen.has(i) || !unvanOlabilir(satirlar[i].metin)) break;
        adaylar.unshift(i);
      }
      if (adaylar.length > 0) {
        unvan = satirlar[adaylar[0]].metin;
        if (adaylar.length > 1) sirket = satirlar[adaylar[1]].metin;
        for (const i of adaylar) {
          sahiplenilen.add(i);
          kullanilan.push(satirlar[i].no);
        }
      }
    }
    if (unvan && !sirket) ({ unvan, sirket } = unvanSirketAyir(unvan));
    return { unvan: unvan ?? '', sirket, tarih: t.aralik, maddeler: [], satirlar: kullanilan };
  });

  // 2. tur: eksik şirket çapadan sonraki kısa satırdan; geri kalanlar madde.
  let mevcut = -1;
  let sirketAranabilir = false;
  satirlar.forEach((s, i) => {
    if (turler[i] === 'capa') {
      mevcut++;
      sirketAranabilir = !isler[mevcut].sirket;
      return;
    }
    if (mevcut < 0 || sahiplenilen.has(i)) return;
    const is = isler[mevcut];
    if (turler[i] === 'duz' && sirketAranabilir && is.maddeler.length === 0 && unvanOlabilir(s.metin)) {
      is.sirket = s.metin;
      is.satirlar.push(s.no);
      sirketAranabilir = false;
      return;
    }
    sirketAranabilir = false;
    if (turler[i] === 'madde') is.maddeler.push(s.metin.replace(MADDE, '').trim());
    else if (is.maddeler.length > 0) is.maddeler[is.maddeler.length - 1] += ` ${s.metin}`;
    else is.maddeler.push(s.metin);
    is.satirlar.push(s.no);
  });
  return isler;
}

// ---- Eğitim ----

const OKUL = /(?<![a-z])(universite|universitesi|university|college|kolej|lise|lisesi|high school|fakulte|fakultesi|faculty|myo|meslek yuksekokulu|yuksekokulu|school|akademi|academy|institute|enstitu|enstitusu)(?![a-z])/;

export function egitimCikar(okuma: OkumaSonucu, bolumler: Bolum[]): Egitim[] {
  void okuma;
  const bolum = bolumBul(bolumler, 'egitim');
  if (!bolum || bolum.satirlar.length === 0) return [];
  const gruplar: OkunanSatir[][] = [];
  for (const s of bolum.satirlar) {
    const okulVar = OKUL.test(katla(s.metin));
    const son = gruplar[gruplar.length - 1];
    if (!son || (okulVar && son.some(x => OKUL.test(katla(x.metin))))) gruplar.push([s]);
    else son.push(s);
  }
  return gruplar.map(g => {
    const metin = g.map(s => s.metin).join(' ');
    const okulSatiri = g.find(s => OKUL.test(katla(s.metin))) ?? g[0];
    const okulTarihi = tarihAraligiBul(okulSatiri.metin);
    const okul = temizle(okulTarihi ? okulSatiri.metin.slice(0, okulTarihi.konum.bas) + ' ' + okulSatiri.metin.slice(okulTarihi.konum.son) : okulSatiri.metin) || null;
    const derece = dereceBul(metin);
    const dereceSatiri = g.find(s => dereceBul(s.metin));
    let bolumAdi: string | null = null;
    if (dereceSatiri) {
      const virgul = dereceSatiri.metin.indexOf(',');
      if (virgul >= 0) bolumAdi = temizle(dereceSatiri.metin.slice(virgul + 1)) || null;
      else {
        const m = dereceSatiri.metin.match(/\s(?:in|of)\s+(.+)$/i);
        if (m) bolumAdi = temizle(m[1]);
      }
    }
    const aralik = tarihAraligiBul(metin)?.aralik ?? null;
    const tek = aralik ? null : tekTarihBul(metin);
    const tarih = aralik ?? (tek ? { bas: tek, bit: tek, ham: String(tek.yil) } : null);
    const devamEdiyor = tarih?.bit === 'halen' || /devam|ongoing|expected|beklenen|halen|ogrenci|student/.test(katla(metin));
    return { okul, derece, bolum: bolumAdi, tarih, devamEdiyor, ham: g.map(s => s.metin).join(' / ') };
  });
}

// ---- Beceriler ----

export function becerileriCikar(okuma: OkumaSonucu, bolumler: Bolum[]): string[] {
  void okuma;
  const bolum = bolumBul(bolumler, 'beceriler');
  if (!bolum) return [];
  let birlesik = '';
  for (const s of bolum.satirlar) {
    if (/ehliyet|licen[cs]e|surucu belgesi/.test(katla(s.metin))) continue;
    birlesik += birlesik && !/[,;|•·]\s*$/.test(birlesik) ? `\n${s.metin}` : ` ${s.metin}`;
  }
  const gorulen = new Set<string>();
  const sonuc: string[] = [];
  for (const parca of birlesik.split(/[,;|•·\n]/)) {
    const beceri = parca.replace(MADDE, '').trim();
    const anahtar = katla(beceri);
    if (!beceri || beceri.length > 60 || gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    sonuc.push(beceri);
  }
  return sonuc;
}

// ---- Diller ----

export function dilleriCikar(okuma: OkumaSonucu, bolumler: Bolum[]): DilBilgisi[] {
  const bolum = bolumBul(bolumler, 'diller');
  const satirlar =
    bolum && bolum.satirlar.length > 0
      ? bolum.satirlar
      : okuma.satirlar.filter(s => dilleriBul(s.metin).length > 0 && seviyeEsle(s.metin).seviye);
  const sonuc: DilBilgisi[] = [];
  satirlar.forEach((s, i) => {
    const diller = dilleriBul(s.metin);
    if (diller.length === 0) return;
    let metin = s.metin;
    const sonraki = satirlar[i + 1];
    if (sonraki && dilleriBul(sonraki.metin).length === 0) metin += ` ${sonraki.metin}`;
    diller.forEach((d, j) => {
      if (sonuc.some(x => x.dil === d.dil)) return;
      const parca = metin.slice(d.bas, j + 1 < diller.length ? diller[j + 1].bas : undefined);
      const sev = seviyeEsle(parca.slice(1));
      sonuc.push({ dil: d.dil, seviye: sev.seviye, ham: parca.trim(), belirsiz: sev.belirsiz, dogrudan: sev.dogrudan, eslemeNotu: sev.not });
    });
  });
  return sonuc;
}

// ---- Ehliyet ve askerlik ----

const EHLIYET_DESENLERI = [
  /(?:driving|driver'?s?)\s+licen[cs]e\s*(?:class\s*)?[:\-–(]?\s*\(?\s*([a-e][12]?)(?![a-z0-9])/,
  /ehliyet(?:\s*sinifi)?\s*[:\-–(]\s*\(?\s*([a-e][12]?)(?![a-z0-9])/,
  /(?<![a-z0-9])([a-e][12]?)\s*sinifi\s*(?:ehliyet|surucu belgesi)/,
  /surucu belgesi\s*[:\-–(]?\s*\(?\s*([a-e][12]?)(?![a-z0-9])/,
];
const EHLIYET_VAR = /(?:driving|driver'?s?)\s+licen[cs]e|ehliyet|surucu belgesi/;

export function ehliyetBul(okuma: OkumaSonucu, _bolumler: Bolum[]): Alan<{ sinif: string }> {
  for (const s of okuma.satirlar) {
    const k = katla(s.metin);
    for (const desen of EHLIYET_DESENLERI) {
      const m = k.match(desen);
      if (m) return { deger: { sinif: m[1].toUpperCase() }, kaynak: kaynak(okuma, [s.no], 'ehliyet ifadesi ve sınıfı'), guven: 'yuksek' };
    }
    if (EHLIYET_VAR.test(k) && !/(?<![a-z])(yok|none|no)(?![a-z])/.test(k)) {
      return { deger: { sinif: 'B' }, kaynak: kaynak(okuma, [s.no], 'ehliyet var ama sınıfı yazmıyor; B varsayıldı'), guven: 'dusuk' };
    }
  }
  return bos();
}

const ASKERLIK = /(?:askerlik|military\s+(?:service|status|obligation))[^\n]{0,40}/;

export function askerlikBul(okuma: OkumaSonucu, _bolumler: Bolum[]): Alan<AskerlikDurumu> {
  for (const s of okuma.satirlar) {
    const m = katla(s.metin).match(ASKERLIK);
    if (!m) continue;
    const p = m[0];
    let durum: AskerlikDurumu | null = null;
    if (/yapilmadi|yapmadim|not completed|pending/.test(p)) durum = 'yapilmadi';
    else if (/tecil|deferr|postpon/.test(p)) durum = 'tecilli';
    else if (/muaf|exempt/.test(p)) durum = 'muaf';
    else if (/tamamla|yapildi|yaptim|bitti|terhis|complet|done|fulfill|served/.test(p)) durum = 'tamamlandi';
    if (durum) return { deger: durum, kaynak: kaynak(okuma, [s.no], 'askerlik ifadesi ve durumu'), guven: 'yuksek' };
  }
  return bos();
}
