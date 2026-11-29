// Metin katmanı uyarıları (tasarım §6.1). Her uyarı: ne oldu, neden önemli, ne yapmalı.
import type { OkumaSonucu, Okuyucu, PdfBelgesi, Uyari, UyariKodu } from '../tipler';
import { OKUYUCU_ADLARI, UYARI_METINLERI } from '../../veri/metinler';
import { EPOSTA, ILETISIM_ETIKETI, LINKEDIN_URL, TELEFON } from '../../veri/desenler';
import { katla } from '../metin/katla';

const EN_AZ_KARAKTER = 30;
const SICRAMA_ESIGI = 0.25;
/** Akıllı okuyucunun (görünüşe en yakın) sırasına göre ters okunan satır çifti oranı eşiği. */
const TERSLIK_ESIGI = 0.2;
const UST_ALT_BANDI = 0.08;

const YAPISIK_DESENLER = [
  /\d{4}[A-ZÇĞİÖŞÜ][a-zçğıöşü]+/g,
  /\d{4}[A-ZÇĞİÖŞÜ]{2,}/g,
  /[a-zçğıöşü]{3,}(?:19|20)\d{2}(?!\d)/g,
  /[A-ZÇĞİÖŞÜ]{3,}[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}/g,
];
const OZEL_KULLANIM = /[-�]/g;
const BITISIK_HARF = /[ﬀ-ﬆ]/g;
const DEGER_DESENI = new RegExp(`${EPOSTA.source}|${TELEFON.source}|${LINKEDIN_URL.source}|https?://|www\\.|\\.com\\b`, 'i');

function uyari(kod: UyariKodu, onem: Uyari['onem'], ne: string, ornekler: string[] = [], okuyucu?: Okuyucu): Uyari {
  const m = UYARI_METINLERI[kod];
  return { kod, onem, baslik: m.baslik, ne, neden: m.neden, oneri: m.oneri, okuyucu, ornekler: ornekler.slice(0, 3) };
}

function baglam(metin: string, bas: number, son: number): string {
  const once = metin.slice(Math.max(0, bas - 15), bas).replace(/\n/g, ' ');
  const sonra = metin.slice(son, son + 15).replace(/\n/g, ' ');
  return `${bas > 15 ? '…' : ''}${once}${metin.slice(bas, son)}${sonra}${son + 15 < metin.length ? '…' : ''}`;
}

function eslesmeler(metin: string, desenler: RegExp[]): string[] {
  const sonuc: { bas: number; metin: string }[] = [];
  for (const desen of desenler) {
    for (const m of metin.matchAll(desen)) sonuc.push({ bas: m.index, metin: baglam(metin, m.index, m.index + m[0].length) });
  }
  return sonuc.sort((a, b) => a.bas - b.bas).map(s => s.metin);
}

/** Satır çiftlerinin ne kadarı akıllı okuyucunun sırasına göre ters okunuyor (0–1). */
function akilliyaGoreTerslik(o: OkumaSonucu, akilli: OkumaSonucu): number {
  if (o.okuyucu === 'akilli') return 0;
  const sira = new Map<number, number>();
  akilli.satirlar.forEach((s, i) => s.ogeIdleri.forEach(id => sira.set(id, i)));
  const dizi = o.satirlar.map(s => Math.min(...s.ogeIdleri.map(id => sira.get(id) ?? Infinity))).filter(Number.isFinite);
  const n = dizi.length;
  if (n < 4) return 0;
  let ters = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (dizi[j] < dizi[i]) ters++;
  return ters / ((n * (n - 1)) / 2);
}

function okumaSirasi(o: OkumaSonucu, akilli: OkumaSonucu): Uyari | null {
  let ciftler = 0;
  let sicrama = 0;
  for (let i = 1; i < o.satirlar.length; i++) {
    const a = o.satirlar[i - 1];
    const b = o.satirlar[i];
    if (!a.kutu || !b.kutu || a.sayfa !== b.sayfa) continue;
    ciftler++;
    const tolerans = 0.5 * Math.max(a.punto ?? 10, b.punto ?? 10);
    if (b.kutu.y + b.kutu.yukseklik > a.kutu.y + a.kutu.yukseklik + tolerans) sicrama++;
  }
  const sicramaOrani = ciftler >= 3 ? sicrama / ciftler : 0;
  const terslik = akilliyaGoreTerslik(o, akilli);
  if (sicramaOrani <= SICRAMA_ESIGI && terslik <= TERSLIK_ESIGI) return null;
  const ne =
    sicramaOrani > SICRAMA_ESIGI
      ? `${OKUYUCU_ADLARI[o.okuyucu]} sayfada sık sık yukarı sıçrıyor (ardışık satırlarda yukarı sıçrama oranı: %${Math.round(100 * sicramaOrani)}).`
      : `${OKUYUCU_ADLARI[o.okuyucu]} metni görünüşten farklı sırayla okuyor (akıllı okuyucuya göre ters okunan satır çifti oranı: %${Math.round(100 * terslik)}).`;
  return uyari(
    'okuma-sirasi',
    'uyari',
    `${ne} İlk okuduğu satırlar aşağıda.`,
    o.satirlar.slice(0, 3).map(s => `${s.no}. ${s.metin}`),
    o.okuyucu,
  );
}

function yapisikKelime(o: OkumaSonucu): Uyari | null {
  const ornekler = eslesmeler(o.metin, YAPISIK_DESENLER);
  if (ornekler.length === 0) return null;
  return uyari('yapisik-kelime', 'uyari', `${OKUYUCU_ADLARI[o.okuyucu]} ${ornekler.length} yerde ayrı parçaları yapıştırıyor.`, ornekler, o.okuyucu);
}

function etiketKopuk(o: OkumaSonucu): Uyari | null {
  const ornekler: string[] = [];
  o.satirlar.forEach((s, i) => {
    if (!ILETISIM_ETIKETI.test(s.metin)) return;
    const sonraki = o.satirlar[i + 1]?.metin ?? '';
    if (!DEGER_DESENI.test(sonraki)) ornekler.push(`${s.metin} → ardından: "${sonraki || '(hiçbir şey)'}"`);
  });
  if (ornekler.length === 0) return null;
  return uyari('etiket-kopuk', 'uyari', `${OKUYUCU_ADLARI[o.okuyucu]} etiketi okuyor ama değerini hemen arkasından okumuyor.`, ornekler, o.okuyucu);
}

function bozukKarakter(o: OkumaSonucu): Uyari | null {
  const desenler = o.okuyucu === 'akilli' ? [OZEL_KULLANIM] : [OZEL_KULLANIM, BITISIK_HARF];
  const ornekler = eslesmeler(o.metin, desenler);
  if (ornekler.length === 0) return null;
  return uyari('bozuk-karakter', 'uyari', `${OKUYUCU_ADLARI[o.okuyucu]} metninde ${ornekler.length} bozuk ya da özel karakter var.`, ornekler, o.okuyucu);
}

function iletisimEksik(basit: OkumaSonucu, akilli: OkumaSonucu): Uyari[] {
  const sonuc: Uyari[] = [];
  const ePosta = (m: string) => m.match(EPOSTA)?.[0] ?? null;
  const telefon = (m: string) => m.match(TELEFON)?.[0] ?? null;
  const [be, ae] = [ePosta(basit.metin), ePosta(akilli.metin)];
  if (ae && be !== ae) {
    sonuc.push(uyari('iletisim-eksik', 'uyari', be ? `Basit okuyucu e-postayı "${be}" diye okuyor; doğrusu "${ae}".` : `Basit okuyucu e-postanı bulamıyor; akıllı okuyucu "${ae}" buluyor.`, [], 'basit'));
  }
  const [bt, at] = [telefon(basit.metin), telefon(akilli.metin)];
  if (at && bt?.replace(/\D/g, '') !== at.replace(/\D/g, '')) {
    sonuc.push(uyari('iletisim-eksik', 'uyari', bt ? `Basit okuyucu telefonu "${bt}" diye okuyor; doğrusu "${at}".` : `Basit okuyucu telefonunu bulamıyor; akıllı okuyucu "${at}" buluyor.`, [], 'basit'));
  }
  return sonuc;
}

function tekrarEdenUstAlt(b: PdfBelgesi, akilli: OkumaSonucu): Uyari | null {
  if (b.sayfalar.length < 2) return null;
  const sayfalar = new Map<string, Set<number>>();
  for (const s of akilli.satirlar) {
    const sayfa = b.sayfalar[s.sayfa - 1];
    if (!s.kutu || !sayfa) continue;
    const ustte = s.kutu.y + s.kutu.yukseklik >= (1 - UST_ALT_BANDI) * sayfa.yukseklik;
    const altta = s.kutu.y <= UST_ALT_BANDI * sayfa.yukseklik;
    if (!ustte && !altta) continue;
    const anahtar = katla(s.metin).replace(/\d+/g, '#');
    if (!sayfalar.has(anahtar)) sayfalar.set(anahtar, new Set());
    sayfalar.get(anahtar)!.add(s.sayfa);
  }
  const tekrarlar = [...sayfalar.entries()].filter(([, k]) => k.size >= 2).map(([m]) => m);
  if (tekrarlar.length === 0) return null;
  return uyari('tekrar-eden-ust-alt', 'bilgi', `${tekrarlar.length} satır birden fazla sayfanın üstünde ya da altında tekrar ediyor.`, tekrarlar);
}

const ONEM_SIRASI = { kritik: 0, uyari: 1, bilgi: 2 } as const;

/** Önce kritik, sonra uyarı, sonra bilgi. */
export function uyarilariSirala(uyarilar: Uyari[]): Uyari[] {
  return [...uyarilar].sort((x, y) => ONEM_SIRASI[x.onem] - ONEM_SIRASI[y.onem]);
}

export function docxKayipUyarisi(kayiplar: string[]): Uyari {
  return uyari('docx-kayip', 'uyari', `Sadece ana metni okuyan ATS ${kayiplar.length} satırı görmez (üst/alt bilgi, metin kutusu ya da tablo).`, kayiplar);
}

export function okumaUyarilari(
  b: PdfBelgesi | null,
  okumalar: { basit: OkumaSonucu; satir?: OkumaSonucu; akilli: OkumaSonucu },
): Uyari[] {
  const sonuc: Uyari[] = [];
  const { basit, satir, akilli } = okumalar;
  if (b && b.sayfalar.length > 2) {
    sonuc.push(uyari('uzun-cv', 'bilgi', `CV ${b.sayfalar.length} sayfa.`));
  }
  const karakter = Math.max(basit.metin.replace(/\s/g, '').length, akilli.metin.replace(/\s/g, '').length);
  if (karakter < EN_AZ_KARAKTER) {
    sonuc.unshift(uyari('metin-katmani-yok', 'kritik', karakter === 0 ? 'Dosyadan hiç metin okunamadı.' : `Dosyadan yalnızca ${karakter} karakter okunabildi.`));
    return sonuc;
  }
  const okuyucular = [basit, satir, akilli].filter((o): o is OkumaSonucu => !!o);
  for (const o of okuyucular) {
    const sirali = okumaSirasi(o, akilli);
    if (sirali) sonuc.push(sirali);
    for (const kontrol of [yapisikKelime, etiketKopuk, bozukKarakter]) {
      const u = kontrol(o);
      if (u) sonuc.push(u);
    }
  }
  sonuc.push(...iletisimEksik(basit, akilli));
  if (akilli.sutunluSayfalar.length > 0) {
    sonuc.push(uyari('iki-sutun', 'bilgi', `Akıllı okuyucu ${akilli.sutunluSayfalar.join(', ')}. sayfada sütunlu düzen buldu.`));
  }
  if (b) {
    const t = tekrarEdenUstAlt(b, akilli);
    if (t) sonuc.push(t);
  }
  return uyarilariSirala(sonuc);
}
