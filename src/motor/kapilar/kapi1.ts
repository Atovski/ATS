// Kapı 1: Eleme soruları (tasarım §6.5). Olmazsa olmaz şartlar LinkedIn'in sorduğu türden sorulara
// çevrilir. İki görünüm: form cevaplarına göre (LinkedIn) ve CV'den okunana göre (şirketin ATS'si).
// Dürüstlük kuralı: araç hiçbir zaman yanlış cevap vermeyi önermez.
import type { AdayBilgileri, IlanAnalizi, Kapi1Gorunum, Kapi1Sonucu, Kapi1Sorusu, Sart, SoruDurumu } from '../tipler';
import { alanAnahtari, ASKERLIK_ADLARI } from '../bilgiler';
import { DERECE_ADLARI, DERECE_SIRASI } from '../../veri/egitim';
import { DIL_ADLARI, SEVIYE_SIRASI } from '../../veri/dilSeviyeleri';
import { katla } from '../metin/katla';

const KAPI1_TURLERI = new Set<Sart['tur']>(['deneyim', 'yoneticilik', 'egitim', 'dil', 'askerlik', 'ehliyet', 'konum', 'calisma-duzeni']);
const YAKINLIK = 0.8;

export const UYGUN_DEGIL = 'Bu ilan şu an sana uygun değil; enerjini şartları tuttuğun ilanlara harca.';
const YAKIN_ONERI = 'Yakın kaldın. Eleme sorusu otomatik çalışır; cevabını değiştirme, benzer ama şartını tuttuğun ilanlara bak.';
const yilYaz = (y: number) => `${String(y).replace('.', ',')} yıl`;

type Degerlendirme = Pick<Kapi1Sorusu, 'soru' | 'istenen' | 'cevap' | 'durum' | 'yakin' | 'neden'> & { varsayim?: boolean };

function eksik(soru: string, istenen: string, neden: string): Degerlendirme {
  return { soru, istenen, cevap: '—', durum: 'bilgi-eksik', yakin: false, neden };
}

function degerlendir(s: Sart, b: AdayBilgileri, ilan: IlanAnalizi): Degerlendirme {
  switch (s.tur) {
    case 'deneyim': {
      const soru = s.deger.alan ? `Kaç yıl "${s.deger.alan}" deneyiminiz var?` : 'Kaç yıl ilgili alanda deneyiminiz var?';
      const istenen = `${s.deger.minYil}+ yıl`;
      const yil = b.alanDeneyimi[alanAnahtari(s, ilan)]?.yil ?? null;
      if (yil === null) return eksik(soru, istenen, 'Bu alandaki deneyimin bilinmiyor.');
      const gecti = yil >= s.deger.minYil;
      return { soru, istenen, cevap: yilYaz(yil), durum: gecti ? 'gecti' : 'takildi', yakin: !gecti && yil >= YAKINLIK * s.deger.minYil, neden: `${s.deger.minYil} yıl isteniyor, sende ${yilYaz(yil)}.` };
    }
    case 'yoneticilik': {
      const soru = 'Kaç yıl ekip yönetimi deneyiminiz var?';
      const min = s.deger.minYil;
      const istenen = min === null ? 'var' : `${min}+ yıl`;
      const yil = b.yoneticilikYil;
      if (yil === null) return eksik(soru, istenen, 'Yöneticilik deneyimin bilinmiyor.');
      const gecti = min === null ? yil > 0 : yil >= min;
      return { soru, istenen, cevap: yilYaz(yil), durum: gecti ? 'gecti' : 'takildi', yakin: !gecti && min !== null && yil >= YAKINLIK * min, neden: min === null ? `Ekip yönetimi deneyimi isteniyor, sende ${yilYaz(yil)}.` : `${min} yıl isteniyor, sende ${yilYaz(yil)}.` };
    }
    case 'egitim': {
      const istenen = DERECE_ADLARI[s.deger.derece];
      const soru = `${istenen} derecesine sahip misiniz?`;
      const d = b.egitim.derece;
      if (!d) return eksik(soru, istenen, 'Eğitim derecen bilinmiyor.');
      const yeterli = DERECE_SIRASI.indexOf(d) >= DERECE_SIRASI.indexOf(s.deger.derece);
      if (yeterli && b.egitim.devamEdiyor) {
        return { soru, istenen, cevap: `${DERECE_ADLARI[d]} (devam ediyor)`, durum: 'takildi', yakin: true, neden: 'Derece henüz tamamlanmamış; mezun olunca bu soruyu geçersin.' };
      }
      return { soru, istenen, cevap: DERECE_ADLARI[d], durum: yeterli ? 'gecti' : 'takildi', yakin: false, neden: `${istenen} isteniyor, sende ${DERECE_ADLARI[d]}.` };
    }
    case 'dil': {
      const ad = DIL_ADLARI[s.deger.dil] ?? s.deger.dil;
      const soru = `${ad} seviyeniz nedir?`;
      const istenen = `${s.deger.seviye}${s.deger.seviyeVarsayildi ? ' (varsayım)' : ''}`;
      const aday = b.diller.find(d => d.dil === s.deger.dil);
      const seviye = aday?.seviye ?? null;
      if (!seviye) return eksik(soru, istenen, `${ad} seviyen bilinmiyor.`);
      const fark = SEVIYE_SIRASI.indexOf(seviye) - SEVIYE_SIRASI.indexOf(s.deger.seviye);
      // İlandaki ya da CV'deki seviye bir ifadeden eşlendiyse ("fluent" → C1) eksik seviye kesin eleme sayılmaz.
      const varsayim = !!s.deger.eslendi || s.deger.seviyeVarsayildi || !!aday?.eslendi;
      const cevap = `${seviye}${aday?.eslendi ? ' (CV\'deki ifadeden eşlendi)' : ''}`;
      if (fark < 0 && varsayim) {
        return { soru, istenen, cevap, durum: 'belirsiz', yakin: fark === -1, varsayim: true, neden: `${s.deger.seviye} isteniyor, sende ${seviye} sayıldı; ikisinden en az biri bir ifadeden yapılan eşleme (varsayım).` };
      }
      return { soru, istenen, cevap, durum: fark >= 0 ? 'gecti' : 'takildi', yakin: fark === -1, varsayim, neden: `${s.deger.seviye} isteniyor, sende ${seviye}.` };
    }
    case 'askerlik': {
      const soru = 'Askerlik hizmetinizi tamamladınız mı ya da muaf mısınız?';
      const istenen = s.deger.tecilKabul ? 'Tamamlandı, muaf ya da tecilli' : 'Tamamlandı ya da muaf';
      const a = b.askerlik;
      if (!a) return eksik(soru, istenen, 'Askerlik durumun bilinmiyor.');
      const gecti = a === 'tamamlandi' || a === 'muaf' || a === 'gecerli-degil' || (a === 'tecilli' && s.deger.tecilKabul);
      return { soru, istenen, cevap: ASKERLIK_ADLARI[a], durum: gecti ? 'gecti' : 'takildi', yakin: false, neden: gecti ? 'Askerlik şartını karşılıyorsun.' : `İlan "${istenen}" istiyor, sende "${ASKERLIK_ADLARI[a]}".` };
    }
    case 'ehliyet': {
      const soru = `Geçerli bir ${s.deger.sinif} sınıfı ehliyetiniz var mı?`;
      const istenen = `${s.deger.sinif} sınıfı`;
      const sinif = b.ehliyet.sinif;
      if (!sinif) return eksik(soru, istenen, 'Ehliyet bilgin yok.');
      const sinifVar = sinif.toUpperCase().split(/[\s,/]+/).includes(s.deger.sinif.toUpperCase());
      const aktifGerekli = /aktif|active/.test(katla(s.kaynakCumle));
      const gecti = sinifVar && !(aktifGerekli && b.ehliyet.aktif === false);
      return { soru, istenen, cevap: `${sinif} sınıfı${b.ehliyet.aktif === false ? ' (aktif kullanmıyor)' : ''}`, durum: gecti ? 'gecti' : 'takildi', yakin: false, neden: gecti ? 'Ehliyet şartını karşılıyorsun.' : `${istenen} ehliyet${aktifGerekli ? ' ve aktif araç kullanımı' : ''} isteniyor.` };
    }
    case 'konum': {
      const sehir = s.deger.sehir ?? ilan.ust.sehir;
      const soru = `${sehir ?? 'İş yeri'} konumuna gidip gelebilir misiniz?`;
      const istenen = sehir ?? 'ilandaki konum';
      if (ilan.ust.model === 'uzaktan') return { soru, istenen, cevap: 'uzaktan çalışma', durum: 'gecti', yakin: false, neden: 'İlan uzaktan çalışma; konum şartı yok sayıldı.' };
      if (!sehir) return eksik(soru, istenen, 'İlandaki şehir anlaşılamadı.');
      if (!b.sehir && b.tasinmayaAcik === null) return eksik(soru, istenen, 'Şehrin bilinmiyor.');
      const ayni = !!b.sehir && katla(b.sehir) === katla(sehir);
      const gecti = ayni || b.tasinmayaAcik === true;
      return { soru, istenen, cevap: ayni ? (b.sehir as string) : b.tasinmayaAcik ? `${b.sehir ?? '—'} (taşınmaya açık)` : (b.sehir ?? '—'), durum: gecti ? 'gecti' : 'takildi', yakin: false, neden: gecti ? 'Konum şartını karşılıyorsun.' : `İlan ${sehir} istiyor, sen ${b.sehir}'dasın ve taşınmaya açık değilsin.` };
    }
    case 'calisma-duzeni': {
      const vardiya = s.deger.duzen === 'vardiya';
      const soru = vardiya ? 'Vardiyalı çalışabilir misiniz?' : 'Hafta sonu çalışabilir misiniz?';
      const cevap = vardiya ? b.vardiya : b.haftaSonu;
      if (cevap === null) return eksik(soru, 'evet', 'Bu soruyu henüz cevaplamadın.');
      return { soru, istenen: 'evet', cevap: cevap ? 'evet' : 'hayır', durum: cevap ? 'gecti' : 'takildi', yakin: false, neden: cevap ? 'Çalışma düzenine uygunsun.' : 'İlan bu çalışma düzenini şart koşuyor.' };
    }
    default:
      return eksik('—', '—', 'Bu şart Kapı 1\'de sorulmaz.');
  }
}

const SAYIM_ADLARI: Record<SoruDurumu, string> = { gecti: 'Geçti', takildi: 'Takıldı', belirsiz: 'Belirsiz', 'bilgi-eksik': 'Bilgi eksik' };
const BELIRSIZ_ONERI = 'Seviye bir ifadeden eşlendi. Gerçek seviyeni "Bilgilerin" ekranında seç; CV\'ne de seviyeni (ör. C1) açıkça yaz.';

function gorunum(sartlar: Sart[], b: AdayBilgileri, ilan: IlanAnalizi, kaynak: 'form' | 'cv'): Kapi1Gorunum {
  const sorular: Kapi1Sorusu[] = sartlar.map(s => {
    const d = degerlendir(s, b, ilan);
    const oneri =
      d.durum === 'bilgi-eksik'
        ? kaynak === 'form' ? '"Bilgilerin" ekranında bu soruyu cevapla.' : 'Doğruysa CV\'ne açıkça yaz; şirketin ATS\'si bunu CV\'den okur.'
        : d.durum === 'belirsiz' ? BELIRSIZ_ONERI
        : d.durum === 'takildi' && d.yakin ? YAKIN_ONERI : '';
    return { sartId: s.id, tur: s.tur, kaynakCumle: s.kaynakCumle, oneri, ...d, varsayim: d.varsayim ?? false };
  });
  if (sorular.length === 0) {
    return { durum: 'gecti', sorular, ozet: 'İlanda olmazsa olmaz şart bulunamadı. Gözden kaçan bir şart varsa "İlan analizi" ekranından ekleyebilirsin.' };
  }
  const durum = sorular.some(x => x.durum === 'takildi') ? 'elendi' : sorular.some(x => x.durum === 'belirsiz') ? 'risk' : sorular.some(x => x.durum === 'bilgi-eksik') ? 'bilgi-eksik' : 'gecti';
  const ozet = (['gecti', 'takildi', 'belirsiz', 'bilgi-eksik'] as SoruDurumu[])
    .filter(d => d !== 'belirsiz' || sorular.some(x => x.durum === 'belirsiz'))
    .map(d => `${SAYIM_ADLARI[d]}: ${sorular.filter(x => x.durum === d).length}`)
    .join(' · ');
  return { durum, sorular, ozet };
}

export function kapi1(ilan: IlanAnalizi, bilgiler: AdayBilgileri, cv: AdayBilgileri): Kapi1Sonucu {
  const sartlar = ilan.sartlar.filter(s => s.guc === 'olmazsa-olmaz' && KAPI1_TURLERI.has(s.tur));
  const formGore = gorunum(sartlar, bilgiler, ilan, 'form');
  const cvGore = gorunum(sartlar, cv, ilan, 'cv');
  const uyumsuzluklar: string[] = [];
  formGore.sorular.forEach((f, i) => {
    const c = cvGore.sorular[i];
    if (f.durum === 'gecti' && c.durum !== 'gecti') {
      uyumsuzluklar.push(`${f.soru} LinkedIn'de geçersin; ama şirketin ATS'si ya da CV'ye bakan İK bunu doğrulayamaz. Doğruysa CV'ne ekle.`);
    }
    if (f.durum === 'takildi' && !f.yakin && c.durum !== 'gecti') f.oneri = UYGUN_DEGIL;
  });
  return { formGore, cvGore, uyumsuzluklar, etiket: 'gercek' };
}
