// Tarih aralığı ayrıştırma: "Aug 2020 - Dec 2021", "08/2020 – 12/2021", "2020 - 2021",
// "Ağustos 2020 - Aralık 2021", "Ağu 2020 ile Halen", "March 2019 to Present". Tasarım §6.2.
import type { Aralik, AyYil, TarihAraligi } from '../tipler';
import { AYLAR, AY_ADLARI, DEVAM_IFADELERI } from '../../veri/aylar';
import { katlaHaritali } from '../metin/katla';

const YIL = '((?:19[5-9]|20\\d)\\d)';
const TOKEN = new RegExp(
  [
    `(?<![a-z])(${AY_ADLARI.join('|')})\\.?,?\\s*${YIL}(?!\\d)`,
    `(?<![\\d/.])(0?[1-9]|1[0-2])[./]${YIL}(?!\\d)`,
    `(?<![\\d/.])${YIL}(?!\\d)`,
    `(?<![a-z])(${DEVAM_IFADELERI.join('|')})(?![a-z])`,
  ].join('|'),
  'g',
);
const AYRAC = /^\s*(?:-|–|—|to|ile|until|\/)\s*$/;

interface Token {
  bas: number;
  son: number;
  deger: AyYil | 'halen';
}

function tokenler(katli: string): Token[] {
  const sonuc: Token[] = [];
  for (const m of katli.matchAll(TOKEN)) {
    const bas = m.index;
    const son = bas + m[0].length;
    if (m[1]) sonuc.push({ bas, son, deger: { yil: Number(m[2]), ay: AYLAR[m[1]] } });
    else if (m[3]) sonuc.push({ bas, son, deger: { yil: Number(m[4]), ay: Number(m[3]) } });
    else if (m[5]) sonuc.push({ bas, son, deger: { yil: Number(m[5]), ay: null } });
    else sonuc.push({ bas, son, deger: 'halen' });
  }
  return sonuc;
}

/** Metindeki ilk tarih aralığı ve orijinal metindeki konumu. */
export function tarihAraligiBul(metin: string): { aralik: TarihAraligi; konum: Aralik } | null {
  const { katli, harita } = katlaHaritali(metin);
  const t = tokenler(katli);
  for (let i = 0; i + 1 < t.length; i++) {
    const a = t[i];
    const b = t[i + 1];
    if (a.deger === 'halen' || !AYRAC.test(katli.slice(a.son, b.bas))) continue;
    const konum = { bas: harita[a.bas], son: harita[b.son] };
    return { aralik: { bas: a.deger, bit: b.deger, ham: metin.slice(konum.bas, konum.son) }, konum };
  }
  // Açık uçlu güncel iş: "Mar 2024 –" (satır sonunda tire), "Since March 2024", "Mart 2024'ten beri".
  for (const a of t) {
    if (a.deger === 'halen') continue;
    const once = katli.slice(0, a.bas);
    const sonra = katli.slice(a.son);
    const tire = /^\s*(?:-|–|—)\s*$/.test(sonra);
    const since = once.match(/(since|from)\s*$/);
    const beri = sonra.match(/^\s*['’]?(?:ten|tan|den|dan)?\s+(?:beri|bu yana|itibaren)/);
    if (!tire && !since && !beri) continue;
    const bas = since ? harita[a.bas - since[0].length] : harita[a.bas];
    const son = tire ? metin.length : beri ? harita[a.son + beri[0].length] : harita[a.son];
    return { aralik: { bas: a.deger, bit: 'halen', ham: metin.slice(bas, son).trim() }, konum: { bas, son } };
  }
  return null;
}

/** Metindeki tek başına yıl ya da ay-yıl ifadeleri (eğitimde "2019" gibi bitiş yılı için). */
export function tekTarihBul(metin: string): AyYil | null {
  const { katli } = katlaHaritali(metin);
  const t = tokenler(katli).find(x => x.deger !== 'halen');
  return t ? (t.deger as AyYil) : null;
}
