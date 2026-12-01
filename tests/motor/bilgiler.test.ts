import { cvdenBilgiler, etkinBilgiler, isAnahtari } from '../../src/motor/bilgiler';
import { ilanAnalizEt } from '../../src/motor/ilan/analiz';
import { BUGUN, ilanMetni, ornekKayit } from '../yardimci';

const i = ilanAnalizEt(ilanMetni('takim-lideri-tr'));

test('CV den varsayilanlar', async () => {
  const cv = cvdenBilgiler(await ornekKayit(), i, BUGUN);
  expect(cv.toplamDeneyimYil).toBe(6.4);
  const [anahtar] = Object.keys(cv.alanDeneyimi);
  expect(cv.alanDeneyimi[anahtar].yil).toBe(6.4);
  expect(cv.sayilanIsler[anahtar]).toHaveLength(2);
  expect(cv).toMatchObject({ yoneticilikYil: 0, sehir: 'İstanbul', askerlik: null, basvuruGunu: 7, egitim: { derece: 'lisans' } });
  expect(cv.diller).toContainEqual({ dil: 'ingilizce', seviye: 'B2', eslendi: true });
});

test('kullanici girdisi kazanir, fark isaretlenir', async () => {
  const k = await ornekKayit();
  const cv = cvdenBilgiler(k, i, BUGUN);
  const r = etkinBilgiler(cv, { egitim: { derece: 'yuksek-lisans', devamEdiyor: false, bolum: null }, askerlik: 'tamamlandi' }, k, BUGUN);
  expect(r.bilgiler.egitim.derece).toBe('yuksek-lisans');
  expect(r.farklar.map(f => f.alan)).toEqual(expect.arrayContaining(['egitim', 'askerlik']));
});

test('is secimi alan deneyimini yeniden hesaplar', async () => {
  const k = await ornekKayit();
  const cv = cvdenBilgiler(k, i, BUGUN);
  const [anahtar] = Object.keys(cv.alanDeneyimi);
  const r = etkinBilgiler(cv, { alanDeneyimi: { [anahtar]: { yil: null, isSecimi: { [isAnahtari(k.isler[1])]: false } } } }, k, BUGUN);
  expect(r.bilgiler.alanDeneyimi[anahtar].yil).toBe(4);
});
