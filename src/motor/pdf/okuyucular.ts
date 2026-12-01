// Aynı metin öğelerinden üç farklı okuma (tasarım §6.1):
//  - basit: öğeleri dosyada yazıldıkları sırayla birleştirir (Tika / PDFBox varsayılanı gibi).
//  - satır: yukarıdan aşağı, soldan sağa dizer; iki sütunu satır satır karıştırır (pdftotext -layout gibi).
//  - akıllı: sütun boşluklarını bulur, her sütunu ayrı okur (modern ticari okuyucular gibi).
import type { Kutu, MetinOgesi, OkumaSonucu, OkunanSatir, Okuyucu, PdfBelgesi } from '../tipler';

/** Aynı satır: taban çizgisi farkı ≤ 0,5 × büyük punto. */
const SATIR_TOLERANSI = 0.5;
/** Satır içinde araya boşluk girmesi için gereken açıklık (punto katı). */
const BOSLUK_ESIGI = 0.25;
/** Akıllı okuyucu: sütun boşluğu en az bu kadar (pt) ve en az 1,2 × medyan punto. */
const EN_DAR_SUTUN_BOSLUGU = 15;
/** Akıllı okuyucu: iki taraf satırlarının bu orandan fazlası aynı hizadaysa tablo sayılır, bölünmez. */
const TABLO_HIZA_ORANI = 0.6;
/** Hiza karşılaştırmasında taban çizgisi toleransı (punto katı); tablo satırları aynı çizgidedir. */
const HIZA_TOLERANSI = 0.2;
/** Akıllı okuyucu: yatay boş bant en az 0,6 × medyan punto. */
const YATAY_BANT_ESIGI = 0.6;

const alt = (o: MetinOgesi) => o.y - 0.2 * o.punto;
const ust = (o: MetinOgesi) => o.y + 0.8 * o.punto;
const sag = (o: MetinOgesi) => o.x + o.genislik;

function ayniSatir(a: MetinOgesi, b: MetinOgesi): boolean {
  return Math.abs(a.y - b.y) <= SATIR_TOLERANSI * Math.max(a.punto, b.punto);
}

function bitisikHarfleriAc(s: string): string {
  return s.replace(/[ﬀ-ﬆ]/g, c => c.normalize('NFKC'));
}

/** Satırdaki öğeleri verilen sırayla birleştirir; geri sıçrama ya da dar açıklık yapışma doğurur. */
function birlestir(ogeler: MetinOgesi[], donustur: (s: string) => string): string {
  let metin = '';
  let onceki: MetinOgesi | null = null;
  for (const o of ogeler) {
    const parca = donustur(o.metin);
    if (onceki && o.x - sag(onceki) > BOSLUK_ESIGI * Math.max(o.punto, onceki.punto)) metin += ' ';
    metin += parca;
    onceki = o;
  }
  return metin.replace(/\s+/g, ' ').trim();
}

function kutuHesapla(ogeler: MetinOgesi[]): Kutu {
  const x = Math.min(...ogeler.map(o => o.x));
  const y = Math.min(...ogeler.map(alt));
  return { x, y, genislik: Math.max(...ogeler.map(sag)) - x, yukseklik: Math.max(...ogeler.map(ust)) - y };
}

interface SatirTaslagi {
  ogeler: MetinOgesi[];
  sayfa: number;
}

function sonucOlustur(
  okuyucu: Okuyucu,
  taslaklar: SatirTaslagi[],
  b: PdfBelgesi,
  sutunluSayfalar: number[] = [],
  donustur: (s: string) => string = s => s,
): OkumaSonucu {
  const satirlar: OkunanSatir[] = [];
  for (const t of taslaklar) {
    const metin = birlestir(t.ogeler, donustur);
    if (!metin) continue;
    satirlar.push({
      no: satirlar.length + 1,
      metin,
      sayfa: t.sayfa,
      kutu: kutuHesapla(t.ogeler),
      ogeIdleri: t.ogeler.map(o => o.id),
      punto: Math.max(...t.ogeler.map(o => o.punto)),
    });
  }
  return { okuyucu, satirlar, metin: satirlar.map(s => s.metin).join('\n'), sayfaSayisi: b.sayfalar.length, sutunluSayfalar };
}

export function basitOku(b: PdfBelgesi): OkumaSonucu {
  const taslaklar: SatirTaslagi[] = [];
  for (const sayfa of b.sayfalar) {
    let mevcut: SatirTaslagi | null = null;
    for (const o of sayfa.ogeler) {
      if (mevcut && ayniSatir(mevcut.ogeler[mevcut.ogeler.length - 1], o)) mevcut.ogeler.push(o);
      else {
        mevcut = { ogeler: [o], sayfa: sayfa.no };
        taslaklar.push(mevcut);
      }
    }
  }
  return sonucOlustur('basit', taslaklar, b);
}

/** Öğeleri satırlara toplar: satırlar yukarıdan aşağı, her satır soldan sağa. */
function satirlaraAyir(ogeler: MetinOgesi[]): MetinOgesi[][] {
  const sirali = [...ogeler].sort((a, b) => b.y - a.y || a.x - b.x);
  const satirlar: MetinOgesi[][] = [];
  for (const o of sirali) {
    const son = satirlar[satirlar.length - 1];
    if (son && ayniSatir(son[0], o)) son.push(o);
    else satirlar.push([o]);
  }
  for (const s of satirlar) s.sort((a, b) => a.x - b.x);
  return satirlar;
}

export function satirOku(b: PdfBelgesi): OkumaSonucu {
  const taslaklar = b.sayfalar.flatMap(sayfa => satirlaraAyir(sayfa.ogeler).map(ogeler => ({ ogeler, sayfa: sayfa.no })));
  return sonucOlustur('satir', taslaklar, b);
}

function medyan(sayilar: number[]): number {
  const s = [...sayilar].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

/** Hiçbir öğenin kesmediği en geniş dikey boşluk. */
function dikeyBoslukBul(ogeler: MetinOgesi[], enDar: number): { bas: number; son: number } | null {
  const araliklar = ogeler.map(o => [o.x, sag(o)] as const).sort((a, b) => a[0] - b[0]);
  let enIyi: { bas: number; son: number } | null = null;
  let kapsamSonu = araliklar[0][1];
  for (const [bas, son] of araliklar.slice(1)) {
    if (bas - kapsamSonu >= enDar && (!enIyi || bas - kapsamSonu > enIyi.son - enIyi.bas)) enIyi = { bas: kapsamSonu, son: bas };
    kapsamSonu = Math.max(kapsamSonu, son);
  }
  return enIyi;
}

/** Hiçbir öğenin kesmediği en geniş yatay bant. */
function yatayBantBul(ogeler: MetinOgesi[], enDar: number): { alt: number; ust: number } | null {
  const araliklar = ogeler.map(o => [alt(o), ust(o)] as const).sort((a, b) => a[0] - b[0]);
  let enIyi: { alt: number; ust: number } | null = null;
  let kapsamUstu = araliklar[0][1];
  for (const [a, u] of araliklar.slice(1)) {
    if (a - kapsamUstu >= enDar && (!enIyi || a - kapsamUstu > enIyi.ust - enIyi.alt)) enIyi = { alt: kapsamUstu, ust: a };
    kapsamUstu = Math.max(kapsamUstu, u);
  }
  return enIyi;
}

/** Küçük taraftaki satırların ne kadarı öbür tarafla aynı taban çizgisinde. */
function hizaOrani(sol: MetinOgesi[][], sagSatirlar: MetinOgesi[][]): number {
  const [kucuk, buyuk] = sol.length <= sagSatirlar.length ? [sol, sagSatirlar] : [sagSatirlar, sol];
  const hizali = kucuk.filter(s =>
    buyuk.some(t => Math.abs(s[0].y - t[0].y) <= HIZA_TOLERANSI * Math.max(s[0].punto, t[0].punto)),
  ).length;
  return hizali / kucuk.length;
}

const yukseklik = (ogeler: MetinOgesi[]) => Math.max(...ogeler.map(ust)) - Math.min(...ogeler.map(alt));

/** Tarih, sayı ya da etiket satırı ("Mar 2022 – Feb 2026", "+90 555…", "Telefon:"). */
const TABLO_SATIRI = /^[\s\d.,:;/()+%–—-]*$|:\s*$|(?:19|20)\d{2}/;

/** Bir taraf çoğunlukla tarih/sayı/etiketse iki taraf bir tablodur (unvan–tarih, etiket–değer); bölünmez. */
function tabloGibi(satirlar: MetinOgesi[][]): boolean {
  const metinler = satirlar.map(s => s.map(o => o.metin).join(' ').trim());
  return metinler.filter(m => TABLO_SATIRI.test(m)).length >= 0.7 * metinler.length;
}

/** Özyinelemeli XY kesme. Önce sütun (dikey), yoksa en geniş yatay bant; yaprakta satır okuması. */
function xyKes(ogeler: MetinOgesi[], sutunBolmesi: (bolge: MetinOgesi[]) => void): MetinOgesi[][] {
  if (ogeler.length === 0) return [];
  const satirlar = satirlaraAyir(ogeler);
  if (satirlar.length <= 1) return satirlar;
  const medyanPunto = medyan(ogeler.map(o => o.punto));

  const bosluk = dikeyBoslukBul(ogeler, Math.max(EN_DAR_SUTUN_BOSLUGU, 1.2 * medyanPunto));
  if (bosluk) {
    const sol = ogeler.filter(o => sag(o) <= bosluk.bas);
    const sagTaraf = ogeler.filter(o => o.x >= bosluk.son);
    const solSatirlar = satirlaraAyir(sol);
    const sagSatirlar = satirlaraAyir(sagTaraf);
    const tablo = hizaOrani(solSatirlar, sagSatirlar) >= TABLO_HIZA_ORANI && (tabloGibi(solSatirlar) || tabloGibi(sagSatirlar));
    if (solSatirlar.length >= 2 && sagSatirlar.length >= 2 && !tablo) {
      sutunBolmesi(ogeler);
      return [...xyKes(sol, sutunBolmesi), ...xyKes(sagTaraf, sutunBolmesi)];
    }
  }

  const bant = yatayBantBul(ogeler, YATAY_BANT_ESIGI * medyanPunto);
  if (bant) {
    const ustTaraf = ogeler.filter(o => alt(o) >= bant.ust);
    const altTaraf = ogeler.filter(o => alt(o) < bant.ust);
    return [...xyKes(ustTaraf, sutunBolmesi), ...xyKes(altTaraf, sutunBolmesi)];
  }
  return satirlar;
}

export function akilliOku(b: PdfBelgesi): OkumaSonucu {
  const taslaklar: SatirTaslagi[] = [];
  const sutunluSayfalar: number[] = [];
  for (const sayfa of b.sayfalar) {
    if (sayfa.ogeler.length === 0) continue;
    const metinYuksekligi = yukseklik(sayfa.ogeler);
    let sutunlu = false;
    const satirlar = xyKes(sayfa.ogeler, bolge => {
      if (yukseklik(bolge) >= 0.5 * metinYuksekligi) sutunlu = true;
    });
    if (sutunlu) sutunluSayfalar.push(sayfa.no);
    for (const ogeler of satirlar) taslaklar.push({ ogeler, sayfa: sayfa.no });
  }
  return sonucOlustur('akilli', taslaklar, b, sutunluSayfalar, bitisikHarfleriAc);
}
