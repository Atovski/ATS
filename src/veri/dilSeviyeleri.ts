// Diller ve seviye eşlemesi (tasarım §6.3). Eşleme bir varsayımdır ve ekranda öyle gösterilir.
//  LinkedIn ölçeği: Elementary ≈ A2, Limited Working ≈ B1, Professional Working ≈ B2,
//                   Full Professional ≈ C1, Native / Bilingual ≈ C2
//  Türkçe ifadeler: başlangıç ≈ A2, orta ≈ B1, iyi ≈ B2, ileri / akıcı ≈ C1, anadil ≈ C2
//  Belirsiz ifadeler düşük seviyeye eşlenir ve belirsizlik gösterilir.
import type { CefrSeviye } from '../motor/tipler';
import { katla } from '../motor/metin/katla';

/** Katlanmış Türkçe ad → metinde geçebilecek katlanmış adlar. */
export const DILLER: Record<string, string[]> = {
  ingilizce: ['ingilizce', 'english'],
  turkce: ['turkce', 'turkish'],
  almanca: ['almanca', 'german', 'deutsch'],
  fransizca: ['fransizca', 'french'],
  ispanyolca: ['ispanyolca', 'spanish'],
  italyanca: ['italyanca', 'italian'],
  arapca: ['arapca', 'arabic'],
  rusca: ['rusca', 'russian'],
  cince: ['cince', 'chinese', 'mandarin'],
  japonca: ['japonca', 'japanese'],
  korece: ['korece', 'korean'],
  felemenkce: ['felemenkce', 'hollandaca', 'dutch'],
  portekizce: ['portekizce', 'portuguese'],
  farsca: ['farsca', 'persian', 'farsi'],
  yunanca: ['yunanca', 'greek'],
  azerice: ['azerice', 'azerbaijani'],
  ukraynaca: ['ukraynaca', 'ukrainian'],
  lehce: ['lehce', 'polish'],
  bulgarca: ['bulgarca', 'bulgarian'],
  romence: ['romence', 'romanian'],
  isvecce: ['isvecce', 'swedish'],
};

export const DIL_ADLARI: Record<string, string> = {
  ingilizce: 'İngilizce', turkce: 'Türkçe', almanca: 'Almanca', fransizca: 'Fransızca', ispanyolca: 'İspanyolca',
  italyanca: 'İtalyanca', arapca: 'Arapça', rusca: 'Rusça', cince: 'Çince', japonca: 'Japonca', korece: 'Korece',
  felemenkce: 'Felemenkçe', portekizce: 'Portekizce', farsca: 'Farsça', yunanca: 'Yunanca', azerice: 'Azerice',
  ukraynaca: 'Ukraynaca', lehce: 'Lehçe', bulgarca: 'Bulgarca', romence: 'Romence', isvecce: 'İsveççe',
};

export const SEVIYE_SIRASI: CefrSeviye[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const BELIRSIZ_NOT = 'Makine seni B2 sayar; C1 isen CV\'ne seviyeyi açıkça yaz.';

/** Sıra önemli: uzun ve özel ifadeler önce. */
const SEVIYE_IFADELERI: { ifade: string; seviye: CefrSeviye; belirsiz?: boolean }[] = [
  { ifade: 'native or bilingual', seviye: 'C2' },
  { ifade: 'mother tongue', seviye: 'C2' },
  { ifade: 'full professional', seviye: 'C1' },
  { ifade: 'professional working', seviye: 'B2' },
  { ifade: 'limited working', seviye: 'B1' },
  { ifade: 'professional proficiency', seviye: 'B2', belirsiz: true },
  { ifade: 'upper intermediate', seviye: 'B2' },
  { ifade: 'pre intermediate', seviye: 'A2' },
  { ifade: 'business level', seviye: 'B2' },
  { ifade: 'very good', seviye: 'C1' },
  { ifade: 'cok iyi', seviye: 'C1' },
  { ifade: 'ileri seviye', seviye: 'C1' },
  { ifade: 'ileri duzey', seviye: 'C1' },
  { ifade: 'ileri derecede', seviye: 'C1' },
  { ifade: 'iyi derecede', seviye: 'B2' },
  { ifade: 'iyi seviye', seviye: 'B2' },
  { ifade: 'orta seviye', seviye: 'B1' },
  { ifade: 'orta duzey', seviye: 'B1' },
  { ifade: 'native', seviye: 'C2' },
  { ifade: 'bilingual', seviye: 'C2' },
  { ifade: 'anadil', seviye: 'C2' },
  { ifade: 'anadili', seviye: 'C2' },
  { ifade: 'ana dil', seviye: 'C2' },
  { ifade: 'fluent', seviye: 'C1' },
  { ifade: 'fluency', seviye: 'C1' },
  { ifade: 'advanced', seviye: 'C1' },
  { ifade: 'proficient', seviye: 'C1' },
  { ifade: 'excellent', seviye: 'C1' },
  { ifade: 'akici', seviye: 'C1' },
  { ifade: 'ileri', seviye: 'C1' },
  { ifade: 'intermediate', seviye: 'B1' },
  { ifade: 'good', seviye: 'B2' },
  { ifade: 'iyi', seviye: 'B2' },
  { ifade: 'orta', seviye: 'B1' },
  { ifade: 'elementary', seviye: 'A2' },
  { ifade: 'basic', seviye: 'A2' },
  { ifade: 'beginner', seviye: 'A2' },
  { ifade: 'baslangic', seviye: 'A2' },
  { ifade: 'temel', seviye: 'A2' },
];

const kelimeDeseni = (ifade: string) => new RegExp(`(?<![a-z])${ifade.replace(/ /g, '\\s+')}(?![a-z])`);
const DESENLER = SEVIYE_IFADELERI.map(s => ({ ...s, desen: kelimeDeseni(s.ifade) }));

export interface SeviyeIfadesi {
  /** Katlanmış metindeki konum. */
  bas: number;
  son: number;
  seviye: CefrSeviye;
  belirsiz: boolean;
  /** CEFR seviyesi (B2, C1…) doğrudan yazıyorsa true; bir ifadeden eşlendiyse (fluent → C1) false. */
  dogrudan: boolean;
  not: string;
}

const CEFR = /(?<![a-z0-9])([abc])([12])(?![0-9])/g;

/** Metindeki bütün seviye ifadeleri, konumlarıyla (aynı yeri kaplayan daha kısa ifadeler atlanır). */
export function seviyeIfadeleriniBul(ifade: string): SeviyeIfadesi[] {
  const k = katla(ifade).replace(/[-_/]/g, ' ');
  const sonuc: SeviyeIfadesi[] = [];
  const dolu = (bas: number, son: number) => sonuc.some(x => bas < x.son && son > x.bas);
  for (const m of k.matchAll(CEFR)) {
    const seviye = `${m[1].toUpperCase()}${m[2]}` as CefrSeviye;
    sonuc.push({ bas: m.index, son: m.index + m[0].length, seviye, belirsiz: false, dogrudan: true, not: `"${seviye}" seviyesi doğrudan yazıyor.` });
  }
  for (const s of DESENLER) {
    for (const m of k.matchAll(new RegExp(s.desen.source, 'g'))) {
      const bas = m.index;
      const son = bas + m[0].length;
      if (dolu(bas, son)) continue;
      sonuc.push({
        bas,
        son,
        seviye: s.seviye,
        belirsiz: !!s.belirsiz,
        dogrudan: false,
        not: s.belirsiz ? `"${s.ifade}" belirsiz bir ifade. ${BELIRSIZ_NOT}` : `"${s.ifade}" ifadesi ${s.seviye} sayıldı (varsayım).`,
      });
    }
  }
  return sonuc.sort((a, b) => a.bas - b.bas);
}

export function seviyeEsle(ifade: string): { seviye: CefrSeviye | null; belirsiz: boolean; dogrudan: boolean; not: string } {
  const k = katla(ifade).replace(/[-_/]+/g, ' ');
  const cefr = k.match(/(?<![a-z0-9])([abc])([12])(?![0-9])/);
  if (cefr) {
    const seviye = `${cefr[1].toUpperCase()}${cefr[2]}` as CefrSeviye;
    return { seviye, belirsiz: false, dogrudan: true, not: `"${seviye}" seviyesi doğrudan yazıyor.` };
  }
  for (const s of DESENLER) {
    if (s.desen.test(k)) {
      return {
        seviye: s.seviye,
        belirsiz: !!s.belirsiz,
        dogrudan: false,
        not: s.belirsiz ? `"${s.ifade}" belirsiz bir ifade. ${BELIRSIZ_NOT}` : `"${s.ifade}" ifadesi ${s.seviye} sayıldı (varsayım).`,
      };
    }
  }
  return { seviye: null, belirsiz: false, dogrudan: false, not: '' };
}

/** Metinde geçen dillerin katlanmış Türkçe adları, geçiş sırasıyla. */
export function dilleriBul(metin: string): { dil: string; bas: number }[] {
  const k = katla(metin);
  const sonuc: { dil: string; bas: number }[] = [];
  for (const [dil, adlar] of Object.entries(DILLER)) {
    for (const ad of adlar) {
      const m = k.match(kelimeDeseni(ad));
      if (m && m.index !== undefined) {
        sonuc.push({ dil, bas: m.index });
        break;
      }
    }
  }
  return sonuc.sort((a, b) => a.bas - b.bas);
}
