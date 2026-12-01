// İlan metnini cümlelere böler ve şartları çıkarır; her şart kaynak cümlesini ve çalışan kuralı taşır.
// Olmazsa olmaz / artı ayrımı: cümle işareti > bölüm başlığı > tür varsayılanı. Tasarım §6.4.
import type { IlanUstBilgi, Sart, SartGucu } from '../tipler';
import {
  ARTI_ISARETLERI,
  ASKERLIK_KALIBI,
  DENEYIM_KELIMESI,
  EHLIYET_KALIBI,
  EHLIYET_SINIFI,
  GENEL_ALAN,
  HAFTA_SONU_KALIBI,
  ILAN_BOLUMLERI,
  KONUM_KALIBI,
  OLMAZSA_ISARETLERI,
  SAYI_DEGERI,
  TECIL_KALIBI,
  VARDIYA_KALIBI,
  YIL_KALIBI,
  YONETIM_KALIBI,
  OLUMSUZ_DUZEN,
  SIRKET_KENDI,
  ADAYA_SESLENIS,
  type BolumTipi,
} from '../../veri/sartKaliplari';
import { KISISEL_BECERILER, ROL_AILELERI } from '../../veri/rolAileleri';
import { DERECE_ADLARI, DERECE_SIRASI, dereceleriBul } from '../../veri/egitim';
import { dilleriBul, seviyeIfadeleriniBul } from '../../veri/dilSeviyeleri';
import { sehirBul } from '../../veri/sehirler';
import { esAnlamGrubu, genislet } from '../../veri/esAnlamlilar';
import { katla, kelimelere } from '../metin/katla';
import { eslestir, kendisiBul } from '../metin/eslestir';
import { hash } from '../metin/hash';

export interface Cumle {
  metin: string;
  bolum: BolumTipi;
  bolumGucu: SartGucu | null;
  bolumBasligi: string | null;
}

export const TUR_ADLARI: Record<Sart['tur'], string> = {
  deneyim: 'deneyim',
  yoneticilik: 'yöneticilik',
  egitim: 'eğitim',
  dil: 'dil',
  askerlik: 'askerlik',
  ehliyet: 'ehliyet',
  konum: 'konum',
  'calisma-duzeni': 'çalışma düzeni',
  beceri: 'beceri',
  'kisisel-beceri': 'kişisel beceri',
};

const baslikAnahtari = (s: string) =>
  katla(s).replace(/[’']/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

const BASLIK_DIZINI = new Map<string, { tip: BolumTipi; guc: SartGucu | null }>();
for (const b of ILAN_BOLUMLERI) for (const baslik of b.basliklar) BASLIK_DIZINI.set(baslik, { tip: b.tip, guc: b.guc });

/** Satır bir ilan bölüm başlığıysa ("Requirements", "Aranan Nitelikler:") tipi ve gücü. */
export function ilanBolumBasligi(satir: string): { tip: BolumTipi; guc: SartGucu | null } | null {
  const k = baslikAnahtari(satir);
  if (!k || k.split(' ').length > 6) return null;
  return BASLIK_DIZINI.get(k) ?? null;
}

export function cumlelereBol(aciklama: string): Cumle[] {
  const sonuc: Cumle[] = [];
  let bolum: BolumTipi = 'genel';
  let bolumGucu: SartGucu | null = null;
  let bolumBasligi: string | null = null;
  for (const ham of aciklama.split('\n')) {
    const maddeli = /^\s*[•\-–—*▪●◦‣·]/.test(ham);
    let satir = ham.replace(/^[\s•\-–—*▪●◦‣·]+/, '').trim();
    if (!satir) continue;
    const baslik = ilanBolumBasligi(satir);
    if (baslik) {
      ({ tip: bolum, guc: bolumGucu } = baslik);
      bolumBasligi = satir.replace(/[:：]\s*$/, '');
      continue;
    }
    // Tanınmayan başlık gibi görünen satır ("Neden biz?", "Ekibimiz:") önceki bölümü devralmasın:
    // soru işaretiyle bitiyorsa her zaman, iki noktayla bitiyorsa şart bölümünün dışındayken genel bölüme geçilir.
    const kisa = satir.split(/\s+/).length <= 8;
    if (!maddeli && kisa && (/\?$/.test(satir) || (/[:：]$/.test(satir) && bolum !== 'sart'))) {
      bolum = 'genel';
      bolumGucu = null;
      bolumBasligi = satir.replace(/[:：?]\s*$/, '');
      continue;
    }
    const satirIci = satir.match(/^([^:]{3,40}):\s*(.+)$/);
    const icBaslik = satirIci ? ilanBolumBasligi(satirIci[1]) : null;
    if (satirIci && icBaslik) {
      ({ tip: bolum, guc: bolumGucu } = icBaslik);
      bolumBasligi = satirIci[1];
      satir = satirIci[2];
    }
    for (const c of satir.split(/(?<=[.!?;])\s+(?=[A-ZÇĞİÖŞÜ0-9])/)) {
      if (c.trim()) sonuc.push({ metin: c.trim(), bolum, bolumGucu, bolumBasligi });
    }
  }
  return sonuc;
}

const ALAN_TERIMLERI = [...new Set(ROL_AILELERI.flatMap(r => r.alanKelimeleri))];
const BECERI_TERIMLERI = genislet([...new Set(ROL_AILELERI.flatMap(r => r.beceriler))]);
const KISISEL_TERIMLER = genislet(KISISEL_BECERILER);

/** Öbekte geçen alan terimi: önce birebir/ek eşleşmelerin en uzunu, yoksa eş anlamlı/çeviri. */
function alanTerimiBul(obek: string): string | null {
  if (!obek.trim()) return null;
  const kelimeler = kelimelere(obek);
  const turler = ALAN_TERIMLERI.map(t => ({ t, tur: eslestir(obek, t, kelimeler).tur }));
  const uzunu = (liste: string[]) => liste.sort((a, b) => b.split(' ').length - a.split(' ').length)[0] ?? null;
  return uzunu(turler.filter(x => x.tur === 'birebir' || x.tur === 'ek').map(x => x.t)) ?? uzunu(turler.filter(x => x.tur === 'es-anlamli' || x.tur === 'ceviri').map(x => x.t));
}

function alanBul(k: string, m: RegExpMatchArray): { alan: string | null; alanHam: string | null } {
  const sonra = k.slice(m.index! + m[0].length);
  const once = k.slice(0, m.index);
  const adaylar: string[] = [];
  const deneyimYeri = sonra.search(DENEYIM_KELIMESI);
  if (deneyimYeri >= 0) adaylar.push(sonra.slice(0, deneyimYeri));
  const ifade = sonra.match(/(?:experience|deneyim\w*|tecrube\w*)\s+(?:in|with|as|within|on)\s+(?:an?\s+|the\s+)?([^,.;()]+)/);
  if (ifade) adaylar.push(ifade[1]);
  const icinde = sonra.match(/^\s*(?:of\s+experience\s+)?(?:in|within)\s+(?:an?\s+|the\s+)?([^,.;()]+)/);
  if (icinde) adaylar.push(icinde[1]);
  adaylar.push(once.split(/\s+/).slice(-5).join(' '));
  for (const aday of adaylar) {
    const alan = alanTerimiBul(aday);
    if (alan) return { alan, alanHam: aday.trim() };
  }
  const ham = (adaylar[0] ?? '').replace(/(?<![a-z])(of|in|with|the|an?|en|az|min)(?![a-z])/g, ' ').replace(/\s+/g, ' ').trim();
  return { alan: null, alanHam: ham && !GENEL_ALAN.test(ham) ? ham : null };
}

function gucBelirle(c: Cumle, tur: Sart['tur']): { guc: SartGucu; kural: string } {
  if (tur === 'kisisel-beceri') return { guc: 'arti', kural: 'kişisel beceriler eleme sebebi sayılmaz → artı' };
  const k = katla(c.metin);
  const olmazsa = k.match(OLMAZSA_ISARETLERI);
  const arti = k.match(ARTI_ISARETLERI);
  if (olmazsa && arti) return { guc: 'olmazsa-olmaz', kural: `cümlede hem "${olmazsa[1]}" hem "${arti[1]}" var → olmazsa olmaz sayıldı` };
  if (olmazsa) return { guc: 'olmazsa-olmaz', kural: `cümlede "${olmazsa[1]}" işareti var → olmazsa olmaz` };
  if (arti) return { guc: 'arti', kural: `cümlede "${arti[1]}" işareti var → artı` };
  if (c.bolumGucu) return { guc: c.bolumGucu, kural: `"${c.bolumBasligi}" bölümünde → ${c.bolumGucu === 'arti' ? 'artı' : 'olmazsa olmaz'}` };
  const guc: SartGucu = tur === 'beceri' ? 'arti' : 'olmazsa-olmaz';
  return {
    guc,
    kural: `işaret yok; ${c.bolum === 'sart' ? 'şart bölümündeki' : 'ilandaki'} ${TUR_ADLARI[tur]} şartı varsayılan olarak ${guc === 'arti' ? 'artı' : 'olmazsa olmaz'}`,
  };
}

type SartTaslagi = Pick<Sart, 'tur' | 'deger'> & { cikarma: string };

export function sartlariCikar(cumleler: Cumle[], ust: IlanUstBilgi): Sart[] {
  const sartBolumuVar = cumleler.some(c => c.bolum === 'sart');
  const adaylar = cumleler.filter(c => c.bolum === 'sart' || (!sartBolumuVar && c.bolum === 'genel'));
  const sartlar: Sart[] = [];
  const kimlikler = new Set<string>();

  const ekle = (c: Cumle, taslak: SartTaslagi, ekAnahtar = '') => {
    const { guc, kural } = gucBelirle(c, taslak.tur);
    const temel = `${taslak.tur}-${hash(katla(c.metin) + (ekAnahtar ? `|${ekAnahtar}` : ''))}`;
    let id = temel;
    for (let n = 2; kimlikler.has(id); n++) id = `${temel}-${n}`;
    kimlikler.add(id);
    sartlar.push({ id, tur: taslak.tur, deger: taslak.deger, guc, kaynakCumle: c.metin, kural: `${taslak.cikarma}; ${kural}`, kullaniciDuzeltti: false } as Sart);
  };

  for (const c of adaylar) {
    const k = katla(c.metin);

    // Deneyim ve yöneticilik yılları
    const yillar = [...k.matchAll(YIL_KALIBI)];
    let deneyimVar = false;
    let yonetimVar = false;
    const sirketAnlatiyor = SIRKET_KENDI.test(k) && !ADAYA_SESLENIS.test(k);
    yillar.forEach(m => {
      const minYil = /^\d+$/.test(m[1]) ? Number(m[1]) : SAYI_DEGERI[m[1]];
      // Yönetim kelimesi yıl ifadesinin hemen yanında olmalı: yıldan sonraki ilk virgüle ya da "ve/and"e kadar,
      // yıldan önce de aynı yan cümle içinde.
      const sonrasi = k.slice(m.index! + m[0].length);
      const kesim = sonrasi.search(/[,;.]|\s(?:and|or|ve|veya|ile)\s/);
      const oncesi = k.slice(Math.max(0, m.index! - 30), m.index).split(/[,;.]/).pop() ?? '';
      const pencere = `${oncesi} ${kesim >= 0 ? sonrasi.slice(0, kesim) : sonrasi.slice(0, 60)}`;
      if (YONETIM_KALIBI.test(pencere)) {
        if (!yonetimVar) ekle(c, { tur: 'yoneticilik', deger: { minYil }, cikarma: `yönetim deneyimi yılı ("${m[0].trim()}")` });
        yonetimVar = true;
        return;
      }
      if (deneyimVar || sirketAnlatiyor || (!DENEYIM_KELIMESI.test(k) && !/(years?|yil)\s+in\s/.test(k.slice(m.index)))) return;
      const { alan, alanHam } = alanBul(k, m);
      ekle(c, { tur: 'deneyim', deger: { minYil, alan, alanHam }, cikarma: `deneyim yılı kalıbı ("${m[0].trim()}"${m[2] ? ', aralığın alt sınırı' : ''})` });
      deneyimVar = true;
    });
    if (yillar.length === 0 && YONETIM_KALIBI.test(k) && /(experience|deneyim|tecrube|management|yonetim)/.test(k)) {
      ekle(c, { tur: 'yoneticilik', deger: { minYil: null }, cikarma: 'yönetim deneyimi ifadesi (yıl yazmıyor)' });
    }

    // Eğitim: kabul edilen en düşük derece
    const dereceler = dereceleriBul(c.metin);
    if (dereceler.length > 0) {
      const derece = dereceler.reduce((a, b) => (DERECE_SIRASI.indexOf(b) < DERECE_SIRASI.indexOf(a) ? b : a));
      ekle(c, { tur: 'egitim', deger: { derece }, cikarma: dereceler.length > 1 ? `eğitim kalıbı; kabul edilen en düşük derece: ${DERECE_ADLARI[derece]}` : 'eğitim kalıbı' });
    }

    // Dil: her dil ayrı şart; seviye o dilin adına en yakın seviye ifadesinden
    const diller = dilleriBul(c.metin);
    if (diller.length > 0) {
      const seviyeler = seviyeIfadeleriniBul(c.metin);
      for (const d of diller) {
        const uzaklik = (s: (typeof seviyeler)[number]) => (s.son <= d.bas ? d.bas - s.son : s.bas - d.bas + 0.5);
        const sev = [...seviyeler].sort((a, b) => uzaklik(a) - uzaklik(b))[0];
        ekle(
          c,
          {
            tur: 'dil',
            deger: { dil: d.dil, seviye: sev?.seviye ?? 'B1', seviyeVarsayildi: !sev, eslendi: !!sev && !sev.dogrudan },
            cikarma: sev ? `dil ve seviye ifadesi (${sev.not})` : 'dil adı var, seviye yazmıyor; B1 varsayıldı',
          },
          d.dil,
        );
      }
    }

    if (ASKERLIK_KALIBI.test(k)) {
      const tecilKabul = TECIL_KALIBI.test(k);
      ekle(c, { tur: 'askerlik', deger: { tecilKabul }, cikarma: tecilKabul ? 'askerlik ifadesi; tecil kabul ediliyor' : 'askerlik ifadesi' });
    }

    if (EHLIYET_KALIBI.test(k)) {
      const m = k.match(EHLIYET_SINIFI);
      const sinif = (m?.[1] ?? m?.[2] ?? 'b').toUpperCase();
      ekle(c, { tur: 'ehliyet', deger: { sinif }, cikarma: m ? 'ehliyet ifadesi ve sınıfı' : 'ehliyet ifadesi; sınıf yazmıyor, B varsayıldı' });
    }

    if (KONUM_KALIBI.test(k)) {
      const sehir = sehirBul(c.metin)?.ad ?? ust.sehir ?? null;
      ekle(c, { tur: 'konum', deger: { sehir }, cikarma: sehirBul(c.metin) ? 'konum ifadesi ve şehir' : 'konum ifadesi; şehir ilanın konumundan' });
    }

    if (!OLUMSUZ_DUZEN.test(k)) {
      if (VARDIYA_KALIBI.test(k)) ekle(c, { tur: 'calisma-duzeni', deger: { duzen: 'vardiya' }, cikarma: 'vardiya ifadesi' });
      else if (HAFTA_SONU_KALIBI.test(k)) ekle(c, { tur: 'calisma-duzeni', deger: { duzen: 'hafta-sonu' }, cikarma: 'hafta sonu ifadesi' });
    }

    // Beceriler ve kişisel beceriler (bir cümlede birden fazla olabilir)
    // İlanın kendi ifadesi gösterilsin diye terimler eş anlamlılarıyla genişletilmiş; grup başına birebir > ek.
    const kelimeler = kelimelere(c.metin);
    const beceriEkle = (terimler: string[], tur: 'beceri' | 'kisisel-beceri') => {
      const enIyi = new Map<string, { terim: string; tur: 'birebir' | 'ek' }>();
      for (const terim of terimler) {
        const e = kendisiBul(kelimeler, terim);
        if (!e) continue;
        const grup = esAnlamGrubu(terim)?.id ?? katla(terim);
        const onceki = enIyi.get(grup);
        if (!onceki || (onceki.tur === 'ek' && e.tur === 'birebir')) enIyi.set(grup, { terim, tur: e.tur });
      }
      for (const { terim, tur: eslesme } of enIyi.values()) {
        ekle(c, { tur, deger: { terim }, cikarma: `${tur === 'beceri' ? 'beceri' : 'kişisel beceri'} sözlüğü (${eslesme === 'ek' ? 'ekli hâliyle' : 'aynen'})` }, katla(terim));
      }
    };
    beceriEkle(BECERI_TERIMLERI, 'beceri');
    beceriEkle(KISISEL_TERIMLER, 'kisisel-beceri');
  }
  return sartlar;
}
