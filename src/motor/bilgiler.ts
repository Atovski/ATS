// Aday bilgileri formu (tasarım §6.3): CV'den dolar, kullanıcı düzeltir. Kapı 1 bu cevapları kullanır.
// CV'den farklı her cevap işaretlenir: formda "evet" deyip CV'de göstermemek Kapı 3'te sorun çıkarır.
import type { AdayBilgileri, AdayKaydi, BilgiFarki, CvBilgileri, IlanAnalizi, Is, Sart } from './tipler';
import { katla } from './metin/katla';
import { alanDeneyimi, toplamDeneyimAy } from './cv/deneyim';
import { alanAnahtarlari } from './ilan/kelimeler';
import { DERECE_ADLARI, DERECE_SIRASI } from '../veri/egitim';
import { DIL_ADLARI } from '../veri/dilSeviyeleri';

export const ASKERLIK_ADLARI = {
  tamamlandi: 'Tamamlandı',
  muaf: 'Muaf',
  tecilli: 'Tecilli',
  yapilmadi: 'Yapılmadı',
  'gecerli-degil': 'Benim için geçerli değil',
} as const;

const yil = (ay: number) => Math.round((ay / 12) * 10) / 10;

/** Deneyim şartının alanı; alan yazmıyorsa ilanın alan ailesi. Kişi düzeyinde saklanır. */
export function alanAnahtari(s: Sart, ilan: IlanAnalizi): string {
  const alan = s.tur === 'deneyim' ? s.deger.alan : null;
  return katla(alan ?? `aile:${ilan.alanAilesi}`);
}

export function isAnahtari(is: Is): string {
  return katla(`${is.unvan}|${is.sirket ?? ''}|${is.tarih?.ham ?? ''}`);
}

export function cvdenBilgiler(k: AdayKaydi, ilan: IlanAnalizi, bugun: Date): CvBilgileri {
  const isVar = k.isler.length > 0;
  const alanlar: AdayBilgileri['alanDeneyimi'] = {};
  const sayilanIsler: CvBilgileri['sayilanIsler'] = {};
  for (const s of ilan.sartlar) {
    if (s.tur !== 'deneyim') continue;
    const anahtar = alanAnahtari(s, ilan);
    if (alanlar[anahtar]) continue;
    const anahtarlar = alanAnahtarlari(s.deger.alan, ilan.alanAilesi);
    // Alan ailesi belirsizse ("diğer") bütün işler sayılır.
    const r = anahtarlar.length > 0 ? alanDeneyimi(k.isler, anahtarlar, bugun) : { ay: k.toplamDeneyimAy, sayilanIsler: k.isler.map((_, i) => i) };
    alanlar[anahtar] = {
      yil: isVar ? yil(r.ay) : null,
      isSecimi: Object.fromEntries(k.isler.map((is, i) => [isAnahtari(is), r.sayilanIsler.includes(i)])),
    };
    sayilanIsler[anahtar] = r.sayilanIsler.map(i => isAnahtari(k.isler[i]));
  }
  const egitim = [...k.egitim]
    .filter(e => e.derece)
    .sort((a, b) => DERECE_SIRASI.indexOf(b.derece!) - DERECE_SIRASI.indexOf(a.derece!))[0];
  return {
    toplamDeneyimYil: isVar ? yil(k.toplamDeneyimAy) : null,
    alanDeneyimi: alanlar,
    yoneticilikYil: isVar ? yil(k.yoneticilik.ay) : null,
    ekipBuyuklugu: k.yoneticilik.ekipBuyuklugu,
    egitim: { derece: egitim?.derece ?? null, devamEdiyor: egitim?.devamEdiyor ?? false, bolum: egitim?.bolum ?? null },
    sehir: k.sehir.deger,
    tasinmayaAcik: null,
    diller: k.diller.map(d => ({ dil: d.dil, seviye: d.seviye, eslendi: d.seviye !== null && !d.dogrudan })),
    askerlik: k.askerlik.deger,
    ehliyet: { sinif: k.ehliyet.deger?.sinif ?? null, aktif: null },
    linkedinBasligi: null,
    vardiya: null,
    haftaSonu: null,
    basvuruGunu: ilan.ust.yasGun,
    sayilanIsler,
  };
}

const goster = (v: unknown) => (v === null || v === undefined || v === '' ? 'yok' : String(v));

export function etkinBilgiler(
  cv: CvBilgileri,
  kullanici: Partial<AdayBilgileri>,
  k: AdayKaydi,
  bugun: Date,
): { bilgiler: AdayBilgileri; farklar: BilgiFarki[] } {
  const { sayilanIsler: _sayilan, ...cvBilgi } = cv;
  void _sayilan;
  const bilgiler: AdayBilgileri = { ...cvBilgi, alanDeneyimi: { ...(kullanici.alanDeneyimi ?? {}) } };
  for (const [anahtar, deger] of Object.entries(kullanici) as [keyof AdayBilgileri, unknown][]) {
    if (anahtar === 'alanDeneyimi' || deger === null || deger === undefined) continue;
    (bilgiler as unknown as Record<string, unknown>)[anahtar] = deger;
  }
  // İç içe alanlar alan alan birleşir: "aktif kullanıyor" demek CV'deki ehliyet sınıfını silmemeli.
  bilgiler.ehliyet = { sinif: kullanici.ehliyet?.sinif ?? cv.ehliyet.sinif, aktif: kullanici.ehliyet?.aktif ?? cv.ehliyet.aktif };
  bilgiler.egitim = {
    derece: kullanici.egitim?.derece ?? cv.egitim.derece,
    devamEdiyor: kullanici.egitim?.devamEdiyor ?? cv.egitim.devamEdiyor,
    bolum: kullanici.egitim?.bolum ?? cv.egitim.bolum,
  };
  for (const [anahtar, cvAlan] of Object.entries(cv.alanDeneyimi)) {
    const u = kullanici.alanDeneyimi?.[anahtar];
    const isSecimi = { ...cvAlan.isSecimi, ...(u?.isSecimi ?? {}) };
    const secilenler = k.isler.filter(is => isSecimi[isAnahtari(is)]);
    const hesap = k.isler.length > 0 ? yil(toplamDeneyimAy(secilenler, bugun)) : null;
    bilgiler.alanDeneyimi[anahtar] = { yil: u?.yil ?? hesap, isSecimi };
  }

  const farklar: BilgiFarki[] = [];
  const fark = (alan: keyof AdayBilgileri, form: unknown, cvDeger: unknown, aciklama: string) => {
    if (form === null || form === undefined || form === cvDeger) return;
    farklar.push({ alan, form: goster(form), cv: goster(cvDeger), aciklama });
  };
  if (kullanici.toplamDeneyimYil != null) fark('toplamDeneyimYil', kullanici.toplamDeneyimYil, cv.toplamDeneyimYil, `Formda ${kullanici.toplamDeneyimYil} yıl dedin; CV'den ${goster(cv.toplamDeneyimYil)} yıl hesaplanıyor.`);
  if (kullanici.yoneticilikYil != null) fark('yoneticilikYil', kullanici.yoneticilikYil, cv.yoneticilikYil, `Formda ${kullanici.yoneticilikYil} yıl yöneticilik dedin; CV'de görünen ${goster(cv.yoneticilikYil)} yıl. CV'de unvan ya da "X kişilik ekip" gibi bir ifade yoksa İK bunu göremez.`);
  if (kullanici.egitim?.derece) {
    const f = kullanici.egitim.derece;
    const c = cv.egitim.derece;
    fark('egitim', DERECE_ADLARI[f], c ? DERECE_ADLARI[c] : null, `Formda ${DERECE_ADLARI[f]} dedin ama CV'de ${c ? `${DERECE_ADLARI[c]} yazıyor` : 'derece yazmıyor'}; şirketin ATS'si bunu doğrulayamaz.`);
  }
  if (kullanici.askerlik) {
    fark('askerlik', ASKERLIK_ADLARI[kullanici.askerlik], cv.askerlik ? ASKERLIK_ADLARI[cv.askerlik] : null, `Formda "${ASKERLIK_ADLARI[kullanici.askerlik]}" dedin ama CV'de ${cv.askerlik ? `"${ASKERLIK_ADLARI[cv.askerlik]}" yazıyor` : 'askerlik bilgisi yok'}.`);
  }
  if (kullanici.ehliyet?.sinif) fark('ehliyet', kullanici.ehliyet.sinif, cv.ehliyet.sinif, `Formda ${kullanici.ehliyet.sinif} sınıfı ehliyet dedin; CV'de ${cv.ehliyet.sinif ? `${cv.ehliyet.sinif} sınıfı yazıyor` : 'ehliyet bilgisi yok'}.`);
  if (kullanici.sehir) fark('sehir', kullanici.sehir, cv.sehir, `Formda ${kullanici.sehir} dedin; CV'de ${cv.sehir ?? 'şehir yok'}.`);
  for (const d of kullanici.diller ?? []) {
    const c = cv.diller.find(x => x.dil === d.dil);
    if (d.seviye && d.seviye !== c?.seviye) {
      farklar.push({ alan: 'diller', form: `${DIL_ADLARI[d.dil] ?? d.dil} ${d.seviye}`, cv: c?.seviye ? `${DIL_ADLARI[d.dil] ?? d.dil} ${c.seviye}` : 'yok', aciklama: `Formda ${DIL_ADLARI[d.dil] ?? d.dil} ${d.seviye} dedin; makine CV'den ${c?.seviye ?? 'seviye okuyamıyor'}. Seviyeni CV'ye açıkça yaz.` });
    }
  }
  for (const [anahtar, u] of Object.entries(kullanici.alanDeneyimi ?? {})) {
    if (u.yil != null && cv.alanDeneyimi[anahtar] && u.yil !== cv.alanDeneyimi[anahtar].yil) {
      farklar.push({ alan: 'alanDeneyimi', form: `${u.yil} yıl`, cv: `${goster(cv.alanDeneyimi[anahtar].yil)} yıl`, aciklama: `Bu alandaki deneyimi formda ${u.yil} yıl dedin; CV'den ${goster(cv.alanDeneyimi[anahtar].yil)} yıl sayılıyor.` });
    }
  }
  return { bilgiler, farklar };
}
