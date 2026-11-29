import { ustBilgiAyristir } from '../../src/motor/ilan/ustBilgi';
import { ilanMetni } from '../yardimci';

test('ingilizce arayuz ust bilgisi', () => {
  const { ust, istatistikler, dil } = ustBilgiAyristir(ilanMetni('musteri-hizmetleri-en'));
  expect(ust).toMatchObject({
    unvan: 'Customer Service Specialist',
    sirket: 'Örnek Destek Hizmetleri A.Ş.',
    sehir: 'İstanbul',
    model: 'ofiste',
    yasGun: 3,
    basvuru: { tur: 'fazla', alt: 100 },
    kolayBasvuru: true,
  });
  expect(istatistikler).toEqual(
    expect.arrayContaining([expect.objectContaining({ ad: 'lisans', yuzde: 41 }), expect.objectContaining({ ad: 'giris-seviyesi', yuzde: 35 })]),
  );
  expect(dil).toBe('en');
});

test('basvuru sayisi ve ilan yasi bicimleri', () => {
  expect(ustBilgiAyristir(ilanMetni('takim-lideri-tr')).ust).toMatchObject({ basvuru: { tur: 'kesin', sayi: 47 }, yasGun: 7, model: 'hibrit' });
  expect(ustBilgiAyristir(ilanMetni('dijital-pazarlama-en')).ust).toMatchObject({ basvuru: { tur: 'az', ust: 25 }, yasGun: 1 });
  expect(ustBilgiAyristir('X · Istanbul · 2 weeks ago · Over 100 applicants').ust.yasGun).toBe(14);
  expect(ustBilgiAyristir('X · Istanbul · 1 month ago').ust.yasGun).toBe(30);
});

test('duz metin ilan', () => {
  const r = ustBilgiAyristir(ilanMetni('satis-tr'));
  expect(r.ust.basvuru).toBeNull();
  expect(r.dil).toBe('tr');
  expect(r.aciklama).toContain('B sınıfı ehliyet');
});

test('cerceve gurultusu ayiklanir', () => {
  const g =
    ilanMetni('musteri-hizmetleri-en') +
    '\nShow more\nSet alert for similar jobs\nAbout the company\nÖrnek Destek Hizmetleri A.Ş.\n5,000 followers\nSimilar jobs\nCustomer Success Manager\n…';
  const { aciklama } = ustBilgiAyristir(g);
  expect(aciklama).not.toMatch(/Show more|Similar jobs|followers|Promoted by hirer|Easy Apply/);
  expect(aciklama).toContain('2+ years');
});
