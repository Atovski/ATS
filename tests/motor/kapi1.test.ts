import { kapi1 } from '../../src/motor/kapilar/kapi1';
import { cvdenBilgiler, etkinBilgiler } from '../../src/motor/bilgiler';
import { ilanAnalizEt } from '../../src/motor/ilan/analiz';
import type { AdayBilgileri, Kapi1Gorunum, Sart } from '../../src/motor/tipler';
import { BUGUN, ilanMetni, ornekKayit } from '../yardimci';

async function hazirla(ilanId: string, kullanici: Partial<AdayBilgileri> = {}) {
  const ilan = ilanAnalizEt(ilanMetni(ilanId));
  const k = await ornekKayit();
  const cv = cvdenBilgiler(k, ilan, BUGUN);
  return { ilan, cv, bilgiler: etkinBilgiler(cv, kullanici, k, BUGUN).bilgiler };
}
const soru = (g: Kapi1Gorunum, tur: Sart['tur']) => g.sorular.find(s => s.tur === tur)!;

test('takim lideri: yoneticilik takildi, askerlik bilgi eksik', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr');
  const g = kapi1(ilan, bilgiler, cv).formGore;
  expect(g.durum).toBe('elendi');
  expect(soru(g, 'deneyim').durum).toBe('gecti');
  expect(soru(g, 'yoneticilik')).toMatchObject({ durum: 'takildi', soru: 'Kaç yıl ekip yönetimi deneyiminiz var?' });
  expect(soru(g, 'askerlik').durum).toBe('bilgi-eksik');
  expect(soru(g, 'dil').durum).toBe('gecti');
});

test('dil bir seviye alti ve seviyeler ifadelerden eslendi: belirsiz, yakin', async () => {
  const { ilan, bilgiler, cv } = await hazirla('musteri-hizmetleri-en');
  expect(soru(kapi1(ilan, bilgiler, cv).formGore, 'dil')).toMatchObject({ durum: 'belirsiz', yakin: true, varsayim: true });
});

test('tecil kabul edilirse tecilli gecer', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr', { askerlik: 'tecilli' });
  expect(soru(kapi1(ilan, bilgiler, cv).formGore, 'askerlik').durum).toBe('gecti');
});

test('formda gecer, CV de gorunmez: uyumsuzluk', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr', { askerlik: 'tamamlandi' });
  const r = kapi1(ilan, bilgiler, cv);
  expect(soru(r.formGore, 'askerlik').durum).toBe('gecti');
  expect(soru(r.cvGore, 'askerlik').durum).toBe('bilgi-eksik');
  expect(r.uyumsuzluklar.join(' ')).toContain("LinkedIn'de geçersin");
});

test('sart yoksa gecer', async () => {
  const { bilgiler, cv } = await hazirla('musteri-hizmetleri-en');
  const g = kapi1(ilanAnalizEt('Customer Support Agent\nWe are hiring!'), bilgiler, cv).formGore;
  expect(g).toMatchObject({ durum: 'gecti', sorular: [] });
  expect(g.ozet).toContain('olmazsa olmaz şart bulunamadı');
});

test('yakin deneyim', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr');
  const d = ilan.sartlar.find(s => s.tur === 'deneyim')!;
  const ilan7 = { ...ilan, sartlar: ilan.sartlar.map(s => (s.id === d.id ? ({ ...d, deger: { ...d.deger, minYil: 7 } } as Sart) : s)) };
  expect(soru(kapi1(ilan7, bilgiler, cv).formGore, 'deneyim')).toMatchObject({ durum: 'takildi', yakin: true });
});
