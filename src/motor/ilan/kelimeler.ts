// Rol ailesi tespiti, deneyim alanı anahtarları ve ilanın anahtar kelimeleri. Tasarım §6.4.
import type { AnahtarKelime, IlanUstBilgi, RolAilesi, Sart } from '../tipler';
import { BELIRGIN_YONETIM_UNVANLARI, KISISEL_BECERILER, ROL_AILELERI, ROL_AILESI_ADLARI } from '../../veri/rolAileleri';
import { ES_ANLAM_GRUPLARI, esAnlamGrubu, genislet } from '../../veri/esAnlamlilar';
import { dilleriBul } from '../../veri/dilSeviyeleri';
import { sehirBul } from '../../veri/sehirler';
import { AYLAR } from '../../veri/aylar';
import { katla, kelimelere } from '../metin/katla';
import { eslestir, kendisiBul } from '../metin/eslestir';
import type { Cumle } from './sartlar';

const SAYILAN = new Set(['birebir', 'ek', 'es-anlamli', 'ceviri']);
const bulunur = (metin: string, terim: string) => SAYILAN.has(eslestir(metin, terim).tur);
const grupAnahtari = (terim: string) => esAnlamGrubu(terim)?.id ?? katla(terim);

export function rolAilesiBul(unvan: string, aciklama: string): { rolAilesi: RolAilesi; alanAilesi: RolAilesi; rolNedeni: string } {
  const puanlar = ROL_AILELERI.filter(r => r.id !== 'diger').map(r => {
    const unvanda = r.unvanKaliplari.filter(k => unvan && bulunur(unvan, k));
    const metinde = [...r.alanKelimeleri, ...r.beceriler].filter(k => bulunur(aciklama, k)).length;
    return { r, unvanda, puan: 3 * unvanda.length + Math.min(10, metinde) };
  });
  const supervizor = puanlar.find(p => p.r.id === 'supervizor')!;
  const digerleri = puanlar.filter(p => p.r.id !== 'supervizor').sort((a, b) => b.puan - a.puan);
  const enIyi = digerleri[0];
  const alanAilesi: RolAilesi = enIyi && enIyi.puan > 0 ? enIyi.r.id : 'diger';
  const alanNedeni = alanAilesi === 'diger' ? 'belirgin bir alan bulunamadı' : `${ROL_AILESI_ADLARI[alanAilesi]}${enIyi.unvanda.length ? ` (unvanda "${enIyi.unvanda[0]}")` : ' (ilan metnindeki kelimelerden)'}`;
  if (supervizor.unvanda.length > 0) {
    return {
      rolAilesi: 'supervizor',
      alanAilesi,
      rolNedeni: `Unvanda "${supervizor.unvanda[0]}" geçiyor → ${ROL_AILESI_ADLARI.supervizor}. Yönetilen alan: ${alanNedeni}.`,
    };
  }
  return { rolAilesi: alanAilesi, alanAilesi, rolNedeni: `Rol ailesi: ${alanNedeni}.` };
}

/** Bir deneyim şartı için CV'de aranacak kelimeler (tasarım §6.2 "alan deneyimi"). */
export function alanAnahtarlari(alan: string | null, aile: RolAilesi): string[] {
  const aileKelimeleri = (id: RolAilesi) => ROL_AILELERI.find(r => r.id === id)?.alanKelimeleri ?? [];
  if (!alan) return aileKelimeleri(aile);
  const grup = esAnlamGrubu(alan);
  const sahibi = ROL_AILELERI.find(r => r.alanKelimeleri.some(k => katla(k) === katla(alan)));
  return [...new Set([alan, ...(grup ? [...grup.tr, ...grup.en] : []), ...(sahibi ? sahibi.alanKelimeleri : [])])];
}

const SOZLUK = [...new Set(ROL_AILELERI.flatMap(r => [...r.alanKelimeleri, ...r.beceriler]))];
const GENIS_SOZLUK = genislet([...SOZLUK, ...KISISEL_BECERILER]);
const KISISEL = new Set(KISISEL_BECERILER.map(grupAnahtari));
const BILINEN_KELIMELER = new Set(
  [...SOZLUK, ...KISISEL_BECERILER, ...ES_ANLAM_GRUPLARI.flatMap(g => [...g.tr, ...g.en]), ...ROL_AILELERI.flatMap(r => r.unvanKaliplari)].flatMap(t =>
    kelimelere(t).map(k => k.katli),
  ),
);
const DURAK = new Set(['i', 'we', 'you', 'our', 'the', 'a', 'an', 'and', 'or', 'in', 'on', 'at', 'for', 'with', 'to', 'of', 'your', 'this', 'that', 'as', 'is', 'are', 'be', 'will', 'us', 'biz', 'siz', 've', 'ile', 'bu', 'bir', 'olarak']);

export function kelimeleriCikar(
  cumleler: Cumle[],
  ust: IlanUstBilgi,
  sartlar: Sart[],
): { kelimeler: AnahtarKelime[]; sozlukDisi: string[] } {
  const sartBolumuVar = cumleler.some(c => c.bolum === 'sart');
  const harita = new Map<string, AnahtarKelime>();
  const ekle = (k: AnahtarKelime) => {
    const anahtar = grupAnahtari(k.terim);
    const var_ = harita.get(anahtar);
    if (!var_) harita.set(anahtar, k);
    else if (k.agirlik > var_.agirlik) harita.set(anahtar, { ...var_, agirlik: k.agirlik, kaynakCumle: k.kaynakCumle ?? var_.kaynakCumle });
  };

  // Unvan
  if (ust.unvan) {
    const tumKaliplar = ROL_AILELERI.flatMap(r => (r.id === 'supervizor' ? BELIRGIN_YONETIM_UNVANLARI : r.unvanKaliplari));
    const unvanKelimeleri = kelimelere(ust.unvan);
    const aynen = tumKaliplar.filter(k => kendisiBul(unvanKelimeleri, k));
    const kaliplar = aynen.length > 0 ? aynen : tumKaliplar.filter(k => bulunur(ust.unvan!, k));
    const enUzunlar = kaliplar.filter(k => !kaliplar.some(d => d !== k && katla(d).includes(katla(k))));
    if (enUzunlar.length > 0) for (const k of enUzunlar) ekle({ terim: k, agirlik: 2, kaynak: 'unvan', kaynakCumle: ust.unvan });
    else ekle({ terim: ust.unvan, agirlik: 2, kaynak: 'unvan', kaynakCumle: ust.unvan });
  }

  // Deneyim alanları
  for (const s of sartlar) {
    if (s.tur === 'deneyim' && s.deger.alan) ekle({ terim: s.deger.alan, agirlik: 2, kaynak: 'alan', kaynakCumle: s.kaynakCumle });
  }

  // Cümlelerdeki sözlük terimleri
  for (const c of cumleler) {
    if (c.bolum === 'yan-hak') continue;
    const agir = c.bolum === 'sart' || (!sartBolumuVar && c.bolum === 'genel');
    const kelimeler = kelimelere(c.metin);
    const enIyi = new Map<string, { terim: string; tur: 'birebir' | 'ek' }>();
    for (const terim of GENIS_SOZLUK) {
      const e = kendisiBul(kelimeler, terim);
      if (!e) continue;
      const grup = grupAnahtari(terim);
      const onceki = enIyi.get(grup);
      if (!onceki || (onceki.tur === 'ek' && e.tur === 'birebir')) enIyi.set(grup, { terim, tur: e.tur });
    }
    for (const [grup, { terim }] of enIyi) {
      const agirlik: 1 | 2 = agir && !KISISEL.has(grup) ? 2 : 1;
      ekle({ terim, agirlik, kaynak: 'sozluk', kaynakCumle: c.metin });
    }
  }

  // Sözlük dışı adaylar: tamamı büyük harf ya da cümle ortasında büyük harfle başlayan, bilinmeyen kelimeler
  const ilanKendi = new Set(kelimelere(`${ust.sirket ?? ''} ${ust.unvan ?? ''} ${ust.konum ?? ''}`).map(k => k.katli));
  const sayac = new Map<string, number>();
  for (const c of cumleler) {
    if (c.bolum === 'yan-hak') continue;
    kelimelere(c.metin).forEach((k, i) => {
      if (i === 0 || !/^[A-ZÇĞİÖŞÜ]/.test(k.ham)) return;
      if (!/^[A-ZÇĞİÖŞÜ0-9]{2,6}$/.test(k.ham) && !/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]+$/.test(k.ham)) return;
      if (BILINEN_KELIMELER.has(k.katli) || DURAK.has(k.katli) || ilanKendi.has(k.katli) || /^[abc][12]$/.test(k.katli)) return;
      if (AYLAR[k.katli] || sehirBul(k.ham) || dilleriBul(k.ham).length > 0) return;
      sayac.set(k.ham, (sayac.get(k.ham) ?? 0) + 1);
    });
  }
  const sozlukDisi = [...sayac.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k]) => k);
  return { kelimeler: [...harita.values()], sozlukDisi };
}
