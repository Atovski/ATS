// Kapı 3: CV açılır (tasarım §6.7). Kelime raporu (birebir / eş anlamlısıyla / yok / yanlış eşleşme),
// ATS'nin CV'den dolduracağı form (basit ve akıllı okuyucu yan yana) ve form–CV tutarlılığı.
import type {
  AdayBilgileri,
  AdayKaydi,
  AtsFormAlani,
  AyYil,
  Celiski,
  IlanAnalizi,
  Kapi1Sonucu,
  Kapi3Sonucu,
  KelimeGrubu,
  KelimeRaporu,
  KelimeSatiri,
  OkumaSonucu,
} from '../tipler';
import type { EslesmeTuru } from '../metin/eslestir';
import { eslestir } from '../metin/eslestir';
import { katla, kelimelere } from '../metin/katla';
import { metinDili } from '../ilan/ustBilgi';
import { baslikTuru } from '../cv/bolumler';
import { DERECE_ADLARI } from '../../veri/egitim';
import { DIL_ADLARI } from '../../veri/dilSeviyeleri';
import { ASKERLIK_ADLARI } from '../bilgiler';

const GRUP: Record<EslesmeTuru, KelimeGrubu> = { birebir: 'birebir', 'es-anlamli': 'es-anlamli', ceviri: 'es-anlamli', ek: 'es-anlamli', yanlis: 'yanlis', yok: 'yok' };

export function kelimeRaporu(ilan: IlanAnalizi, okuma: OkumaSonucu): KelimeRaporu {
  const kelimeler = kelimelere(okuma.metin);
  const olmazsa = new Set(
    ilan.sartlar.filter(s => s.tur === 'beceri' && s.guc === 'olmazsa-olmaz').map(s => katla((s.deger as { terim: string }).terim)),
  );
  const satirlar: KelimeSatiri[] = ilan.kelimeler.map(k => {
    const e = eslestir(okuma.metin, k.terim, kelimeler);
    return { terim: k.terim, agirlik: k.agirlik, tur: e.tur, grup: GRUP[e.tur], bulunan: e.bulunan, konumlar: e.konumlar, neden: e.neden, olmazsaOlmaz: olmazsa.has(katla(k.terim)) };
  });
  const toplam = satirlar.reduce((t, s) => t + s.agirlik, 0);
  const bulunan = satirlar.filter(s => s.grup === 'birebir' || s.grup === 'es-anlamli').reduce((t, s) => t + s.agirlik, 0);
  const birebir = satirlar.filter(s => s.grup === 'birebir').length;
  const esAnlamli = satirlar.filter(s => s.grup === 'es-anlamli').length;
  const cvDili = metinDili(okuma.metin);
  return {
    okuyucu: okuma.okuyucu,
    satirlar,
    ozet: { toplam: satirlar.length, birebir, esAnlamli, agirlikliKapsama: toplam ? bulunan / toplam : 0 },
    dilFarki: cvDili !== 'karisik' && cvDili !== ilan.dil ? { ilanDili: ilan.dil, cvDili, birebirSayisi: birebir, akilliSayisi: birebir + esAnlamli } : null,
  };
}

const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const tarihYaz = (t: AyYil | 'halen' | undefined) => (!t ? null : t === 'halen' ? 'Halen' : t.ay ? `${AY_KISA[t.ay - 1]} ${t.yil}` : String(t.yil));

function isimBol(isim: string | null): { ad: string | null; soyad: string | null } {
  if (!isim) return { ad: null, soyad: null };
  const p = isim.trim().split(/\s+/);
  return p.length === 1 ? { ad: p[0], soyad: null } : { ad: p.slice(0, -1).join(' '), soyad: p[p.length - 1] };
}

const ONEMLI = new Set(['Ad', 'E-posta', 'Telefon']);

export function atsFormu(basit: AdayKaydi, akilli: AdayKaydi): AtsFormAlani[] {
  const b = isimBol(basit.isim.deger);
  const a = isimBol(akilli.isim.deger);
  const alanlar: [string, string | null, string | null][] = [
    ['Ad', b.ad, a.ad],
    ['Soyad', b.soyad, a.soyad],
    ['E-posta', basit.eposta.deger, akilli.eposta.deger],
    ['Telefon', basit.telefon.deger, akilli.telefon.deger],
    ['Şehir', basit.sehir.deger, akilli.sehir.deger],
    ['LinkedIn', basit.linkedin.deger, akilli.linkedin.deger],
  ];
  const isSayisi = Math.max(basit.isler.length, akilli.isler.length, 1);
  for (let i = 0; i < isSayisi; i++) {
    const [x, y] = [basit.isler[i], akilli.isler[i]];
    alanlar.push(
      [`İş ${i + 1} unvanı`, x?.unvan || null, y?.unvan || null],
      [`İş ${i + 1} şirketi`, x?.sirket ?? null, y?.sirket ?? null],
      [`İş ${i + 1} başlangıç`, tarihYaz(x?.tarih?.bas), tarihYaz(y?.tarih?.bas)],
      [`İş ${i + 1} bitiş`, tarihYaz(x?.tarih?.bit), tarihYaz(y?.tarih?.bit)],
    );
  }
  const derece = (k: AdayKaydi) => (k.egitim[0]?.derece ? DERECE_ADLARI[k.egitim[0].derece] : null);
  const diller = (k: AdayKaydi) => k.diller.map(d => `${DIL_ADLARI[d.dil] ?? d.dil} ${d.seviye ?? '?'}`).join(', ') || null;
  alanlar.push(
    ['Okul', basit.egitim[0]?.okul ?? null, akilli.egitim[0]?.okul ?? null],
    ['Derece', derece(basit), derece(akilli)],
    ['Beceriler', basit.beceriler.join(', ') || null, akilli.beceriler.join(', ') || null],
    ['Diller', diller(basit), diller(akilli)],
  );
  return alanlar.map(([alan, bs, ak]) => {
    let sorun: string | null = null;
    if (alan === 'Ad' && basit.isim.deger && baslikTuru(basit.isim.deger)) {
      sorun = `İsim alanına '${basit.isim.deger}' yazıldı, çünkü basit okuyucu ilk satırı isim sayıyor.`;
    } else if (!bs && ak) sorun = 'Basit okuyucu bu alanı bulamadı.';
    else if (bs && ak && katla(bs) !== katla(ak)) sorun = "İki okuyucu farklı okudu; eski tip ATS'ler basit okuyucunun yazdığını kaydeder.";
    else if (!bs && !ak && ONEMLI.has(alan)) sorun = 'İki okuyucu da bulamadı.';
    return { alan, basit: bs, akilli: ak, sorun };
  });
}

export function tutarlilik(bilgiler: AdayBilgileri, cv: AdayBilgileri): Celiski[] {
  const sonuc: Celiski[] = [];
  const fd = bilgiler.egitim.derece;
  const cd = cv.egitim.derece;
  if (fd && fd !== cd) {
    sonuc.push({ alan: 'egitim', form: DERECE_ADLARI[fd], cv: cd ? DERECE_ADLARI[cd] : 'yazmıyor', neden: `Formda ${DERECE_ADLARI[fd]} diyorsun ama CV'de ${cd ? DERECE_ADLARI[cd] : 'derece yazmıyor'}.` });
  }
  if (bilgiler.toplamDeneyimYil !== null && cv.toplamDeneyimYil !== null && Math.abs(bilgiler.toplamDeneyimYil - cv.toplamDeneyimYil) > 0.5) {
    sonuc.push({ alan: 'toplamDeneyimYil', form: `${bilgiler.toplamDeneyimYil} yıl`, cv: `${cv.toplamDeneyimYil} yıl`, neden: 'Formdaki toplam deneyimle CV\'deki tarihlerden hesaplanan arasında fark var.' });
  }
  for (const d of bilgiler.diller) {
    const c = cv.diller.find(x => x.dil === d.dil);
    if (d.seviye && d.seviye !== c?.seviye) {
      sonuc.push({ alan: 'diller', form: `${DIL_ADLARI[d.dil] ?? d.dil} ${d.seviye}`, cv: c?.seviye ?? 'yok', neden: `CV'de ${DIL_ADLARI[d.dil] ?? d.dil} seviyesi ${c?.seviye ? `${c.seviye} okunuyor` : 'okunamıyor'}.` });
    }
  }
  if (bilgiler.askerlik && bilgiler.askerlik !== cv.askerlik) {
    sonuc.push({ alan: 'askerlik', form: ASKERLIK_ADLARI[bilgiler.askerlik], cv: cv.askerlik ? ASKERLIK_ADLARI[cv.askerlik] : 'yazmıyor', neden: 'Askerlik durumu CV\'de görünmüyor ya da farklı.' });
  }
  if (bilgiler.ehliyet.sinif && bilgiler.ehliyet.sinif !== cv.ehliyet.sinif) {
    sonuc.push({ alan: 'ehliyet', form: bilgiler.ehliyet.sinif, cv: cv.ehliyet.sinif ?? 'yazmıyor', neden: 'Ehliyet bilgisi CV\'de görünmüyor ya da farklı.' });
  }
  return sonuc;
}

export function kapi3(
  ilan: IlanAnalizi,
  okuma: OkumaSonucu,
  kayitlar: { basit: AdayKaydi; akilli: AdayKaydi },
  bilgiler: AdayBilgileri,
  cv: AdayBilgileri,
  k1: Kapi1Sonucu,
): Kapi3Sonucu {
  return {
    rapor: kelimeRaporu(ilan, okuma),
    atsFormu: atsFormu(kayitlar.basit, kayitlar.akilli),
    celiskiler: tutarlilik(bilgiler, cv),
    gecseydin: k1.formGore.durum === 'elendi',
    etiket: 'gercek',
  };
}
