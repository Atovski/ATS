// Okunan metin → ATS'nin veritabanına yazacağı aday kaydı. Tasarım §6.2.
import type { AdayKaydi, OkumaSonucu } from '../tipler';
import { bolumlereAyir } from './bolumler';
import { askerlikBul, becerileriCikar, dilleriCikar, egitimCikar, ehliyetBul, iletisimBul, isimBul, isleriCikar, ozetBul } from './alanlar';
import { bosluklar, toplamDeneyimAy, yoneticilikDeneyimi } from './deneyim';

export function adayKaydiOlustur(okuma: OkumaSonucu, bugun: Date): AdayKaydi {
  const bolumler = bolumlereAyir(okuma.satirlar);
  const isim = isimBul(okuma, bolumler);
  const iletisim = iletisimBul(okuma, bolumler, isim.kaynak?.satirlar[0]);
  const isler = isleriCikar(okuma, bolumler);
  return {
    okuyucu: okuma.okuyucu,
    isim,
    eposta: iletisim.eposta,
    telefon: iletisim.telefon,
    sehir: iletisim.sehir,
    linkedin: iletisim.linkedin,
    ozet: ozetBul(okuma, bolumler),
    isler,
    egitim: egitimCikar(okuma, bolumler),
    beceriler: becerileriCikar(okuma, bolumler),
    diller: dilleriCikar(okuma, bolumler),
    ehliyet: ehliyetBul(okuma, bolumler),
    askerlik: askerlikBul(okuma, bolumler),
    bolumler,
    toplamDeneyimAy: toplamDeneyimAy(isler, bugun),
    bosluklar: bosluklar(isler, bugun),
    yoneticilik: yoneticilikDeneyimi(isler, bugun),
    metin: okuma.metin,
  };
}
