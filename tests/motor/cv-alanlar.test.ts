import { tarihAraligiBul } from '../../src/motor/cv/tarih';
import { baslikTuru, bolumlereAyir } from '../../src/motor/cv/bolumler';
import { askerlikBul, ehliyetBul, isleriCikar } from '../../src/motor/cv/alanlar';
import { seviyeEsle } from '../../src/veri/dilSeviyeleri';
import { dereceBul } from '../../src/veri/egitim';
import { okuma, satirlar } from '../yardimci';

test('tarih bicimleri', () => {
  const t = (s: string) => tarihAraligiBul(s)?.aralik;
  expect(t('Aug 2020 - Dec 2021')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: { yil: 2021, ay: 12 } });
  expect(t('08/2020 – 12/2021')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: { yil: 2021, ay: 12 } });
  expect(t('2020 - 2021')).toMatchObject({ bas: { yil: 2020, ay: null }, bit: { yil: 2021, ay: null } });
  expect(t('Ağustos 2020 - Aralık 2021')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: { yil: 2021, ay: 12 } });
  expect(t('Ağu 2020 ile Halen')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: 'halen' });
  expect(t('March 2019 to Present')).toMatchObject({ bit: 'halen' });
  expect(t('Mar 2022 – Feb 2026Customer Support')).toMatchObject({ bit: { yil: 2026, ay: 2 } });
  expect(t('Customer Support Specialist')).toBeUndefined();
});

test('bolum basliklari', () => {
  expect(baslikTuru('WORK EXPERIENCE')).toBe('deneyim');
  expect(baslikTuru('İş Deneyimi')).toBe('deneyim');
  expect(baslikTuru('Yetkinlikler')).toBe('beceriler');
  expect(baslikTuru('Experience in customer service and sales')).toBeNull();
});

test('art arda basliklar bolumleri bosaltir', () => {
  const b = bolumlereAyir(satirlar(['SKILLS', 'EXPERIENCE', 'SUMMARY', 'Zendesk', 'Customer Support Specialist']));
  expect(b.find(x => x.tur === 'deneyim')!.satirlar).toHaveLength(0);
  expect(b.find(x => x.tur === 'ozet')!.satirlar).toHaveLength(2);
});

test('isleri cikar: ayni satir, ayri satir, yapisik', () => {
  const kayit = (m: string[]) => {
    const o = okuma(m);
    return isleriCikar(o, bolumlereAyir(o.satirlar));
  };
  expect(kayit(['EXPERIENCE', 'Team Lead | Örnek A.Ş.   Jan 2020 - Present', '• Led 6 agents'])[0])
    .toMatchObject({ unvan: 'Team Lead', sirket: 'Örnek A.Ş.', maddeler: ['Led 6 agents'] });
  expect(kayit(['EXPERIENCE', 'Call Center Agent', 'Hayali Telekom A.Ş.', 'Sep 2019 – Jan 2022'])[0])
    .toMatchObject({ unvan: 'Call Center Agent', sirket: 'Hayali Telekom A.Ş.' });
  expect(kayit(['EXPERIENCE', 'Mar 2022 – Feb 2026Customer Support Specialist'])[0].unvan).toBe('Customer Support Specialist');
});

test('dil seviyesi eslemesi', () => {
  expect(seviyeEsle('Professional Working Proficiency')).toMatchObject({ seviye: 'B2', belirsiz: false });
  expect(seviyeEsle('Professional Proficiency')).toMatchObject({ seviye: 'B2', belirsiz: true });
  expect(seviyeEsle('Full Professional Proficiency').seviye).toBe('C1');
  expect(seviyeEsle('ileri seviye').seviye).toBe('C1');
  expect(seviyeEsle('iyi derecede').seviye).toBe('B2');
  expect(seviyeEsle('Native').seviye).toBe('C2');
  expect(seviyeEsle('B1').seviye).toBe('B1');
});

test('ehliyet, askerlik, derece', () => {
  expect(ehliyetBul(okuma(['Driving License: B']), []).deger).toEqual({ sinif: 'B' });
  expect(ehliyetBul(okuma(['B sınıfı ehliyet']), []).deger).toEqual({ sinif: 'B' });
  expect(askerlikBul(okuma(['Askerlik: Tecilli (2027)']), []).deger).toBe('tecilli');
  expect(askerlikBul(okuma(['Military service: completed']), []).deger).toBe('tamamlandi');
  expect(dereceBul("Bachelor's Degree, Business Administration")).toBe('lisans');
  expect(dereceBul('Yüksek Lisans, İşletme')).toBe('yuksek-lisans');
  expect(dereceBul('Meslek Yüksekokulu, Önlisans')).toBe('on-lisans');
});

test('virgulle ayrilmis unvan ve sirket', () => {
  const o = okuma(['EXPERIENCE', 'Service Agent, Örnek Hizmet A.Ş.   Jan 2020 - Present', '• Answered calls']);
  expect(isleriCikar(o, bolumlereAyir(o.satirlar))[0]).toMatchObject({ unvan: 'Service Agent', sirket: 'Örnek Hizmet A.Ş.' });
});
