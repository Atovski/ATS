// Deneyim hesapları (tasarım §6.2): toplam süre (çakışan aylar bir kez), boşluklar,
// alan deneyimi ve yöneticilik deneyimi. "Bugün" dışarıdan verilir; sonuçlar belirlenimcidir.
import type { AdayKaydi, AyYil, Bosluk, Is, TarihAraligi } from '../tipler';
import { eslestir } from '../metin/eslestir';
import { katla } from '../metin/katla';

const LISTELEME_ESIGI = 3;
const UYARI_ESIGI = 6;

const endeks = (a: AyYil, eksikAy: number) => a.yil * 12 + ((a.ay ?? eksikAy) - 1);
const bugunEndeksi = (bugun: Date) => bugun.getUTCFullYear() * 12 + bugun.getUTCMonth();
const ayYil = (i: number): AyYil => ({ yil: Math.floor(i / 12), ay: (i % 12) + 1 });

/** Ay endeksleriyle [başlangıç, bitiş]; gelecekteki ya da ters sıralı aralık null. */
function aralikEndeksi(t: TarihAraligi | null, bugun: Date): [number, number] | null {
  if (!t) return null;
  const b = bugunEndeksi(bugun);
  const bas = endeks(t.bas, 1);
  const bit = Math.min(t.bit === 'halen' ? b : endeks(t.bit, 12), b);
  if (bas > b || bas > bit) return null;
  return [bas, bit];
}

/** Bir işin süresi (iki uç dahil ay). Tarihsiz, gelecekte ya da ters sıralıysa null. */
export function isAySayisi(t: TarihAraligi | null, bugun: Date): number | null {
  const a = aralikEndeksi(t, bugun);
  return a ? a[1] - a[0] + 1 : null;
}

function birlesikAraliklar(isler: Is[], bugun: Date): [number, number][] {
  const araliklar = isler
    .map(i => aralikEndeksi(i.tarih, bugun))
    .filter((a): a is [number, number] => a !== null)
    .sort((a, b) => a[0] - b[0]);
  const sonuc: [number, number][] = [];
  for (const [bas, bit] of araliklar) {
    const son = sonuc[sonuc.length - 1];
    if (son && bas <= son[1] + 1) son[1] = Math.max(son[1], bit);
    else sonuc.push([bas, bit]);
  }
  return sonuc;
}

export function toplamDeneyimAy(isler: Is[], bugun: Date): number {
  return birlesikAraliklar(isler, bugun).reduce((t, [bas, bit]) => t + bit - bas + 1, 0);
}

/** 3 aydan uzun boşluklar; son işten bugüne geçen süre de boşluk sayılır. */
export function bosluklar(isler: Is[], bugun: Date): Bosluk[] {
  const a = birlesikAraliklar(isler, bugun);
  const sonuc: Bosluk[] = [];
  for (let i = 1; i < a.length; i++) {
    const ay = a[i][0] - a[i - 1][1] - 1;
    if (ay > LISTELEME_ESIGI) sonuc.push({ bas: ayYil(a[i - 1][1] + 1), bit: ayYil(a[i][0] - 1), ay, uyari: ay > UYARI_ESIGI });
  }
  const son = a[a.length - 1];
  if (son) {
    // "Sonraki iş gelecek ay başlıyormuş gibi": bu ay da boşluğa dahil.
    const ay = bugunEndeksi(bugun) - son[1];
    if (ay > LISTELEME_ESIGI) sonuc.push({ bas: ayYil(son[1] + 1), bit: 'bugun', ay, uyari: ay > UYARI_ESIGI });
  }
  return sonuc;
}

const SAYILAN_TURLER = new Set(['birebir', 'ek', 'es-anlamli', 'ceviri']);

/** Unvanında ya da maddelerinde anahtarlardan biri geçen işlerin birleşik süresi. */
export function alanDeneyimi(isler: Is[], anahtarlar: string[], bugun: Date): { ay: number; sayilanIsler: number[] } {
  const sayilanIsler = isler.flatMap((is, i) => {
    const metin = [is.unvan, ...is.maddeler].join('\n');
    return anahtarlar.some(a => SAYILAN_TURLER.has(eslestir(metin, a).tur)) ? [i] : [];
  });
  return { ay: toplamDeneyimAy(sayilanIsler.map(i => isler[i]), bugun), sayilanIsler };
}

// Türkçe iyelik ekleri de kabul edilir ("Takım Lideri", "Süpervizörü", "Yöneticisi", "Müdürü").
// Tek başına "lead" sayılmaz ("Lead Generation Specialist" yönetici değildir).
const YONETICI_UNVANI = /(?<![a-z])(lider(?:i)?|leader|team lead|shift lead|supervisor|supervizor(?:u)?|yonetici(?:si)?|manager|mudur(?:u)?|sorumlu(?:su)?|head of)(?![a-z])/;
/** Maddede yönetim fiili olmalı: "Worked in a team of 12" yönetim değildir. */
const YONETIM_FIILI = /(?<![a-z])(managed|led|supervised|oversaw|yonettim|yonettigim|yonetiyorum|yonetti|liderlik ettim|liderligini yaptim)(?![a-z])/;
const EKIP_SAYISI = [/team\s+of\s+(\d+)/, /(\d+)\s*kisilik/, /(\d+)\s+(?:agents|people|staff|team members|representatives|employees|kisi|temsilci)/, /(?:managed|led|supervised|oversaw)\s+(?:a\s+)?(\d+)/];

export function yoneticilikDeneyimi(isler: Is[], bugun: Date): AdayKaydi['yoneticilik'] {
  const sayilan: number[] = [];
  let ekipBuyuklugu: number | null = null;
  isler.forEach((is, i) => {
    let ekip: number | null = null;
    let yonetimMaddesi = false;
    for (const madde of is.maddeler) {
      const k = katla(madde);
      if (!YONETIM_FIILI.test(k)) continue;
      yonetimMaddesi = true;
      for (const kalip of EKIP_SAYISI) {
        const m = k.match(kalip);
        if (m) {
          ekip = Math.max(ekip ?? 0, Number(m[1]));
          break;
        }
      }
    }
    if (YONETICI_UNVANI.test(katla(is.unvan)) || yonetimMaddesi) {
      sayilan.push(i);
      if (ekip !== null) ekipBuyuklugu = Math.max(ekipBuyuklugu ?? 0, ekip);
    }
  });
  return { ay: toplamDeneyimAy(sayilan.map(i => isler[i]), bugun), isler: sayilan, ekipBuyuklugu };
}
