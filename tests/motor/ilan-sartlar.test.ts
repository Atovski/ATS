import { BOS_DUZELTME, duzeltmeleriUygula, ilanAnalizEt } from '../../src/motor/ilan/analiz';
import type { Sart } from '../../src/motor/tipler';
import { ilanMetni } from '../yardimci';

const a = (id: string) => ilanAnalizEt(ilanMetni(id));
const cikar = (metin: string) => ilanAnalizEt(metin).sartlar;
function bul<T extends Sart['tur']>(s: Sart[], tur: T): Extract<Sart, { tur: T }> | undefined {
  return s.find(x => x.tur === tur) as Extract<Sart, { tur: T }> | undefined;
}

test('musteri hizmetleri EN', () => {
  const s = a('musteri-hizmetleri-en').sartlar;
  expect(bul(s, 'deneyim')).toMatchObject({ deger: { minYil: 2, alan: 'customer service' }, guc: 'olmazsa-olmaz' });
  expect(bul(s, 'egitim')).toMatchObject({ deger: { derece: 'lisans' }, guc: 'olmazsa-olmaz' });
  expect(bul(s, 'dil')).toMatchObject({ deger: { dil: 'ingilizce', seviye: 'C1' } });
  expect(bul(s, 'calisma-duzeni')!.deger).toEqual({ duzen: 'vardiya' });
  const beceriler = s.filter(x => x.tur === 'beceri').map(x => [(x.deger as { terim: string }).terim, x.guc]);
  expect(beceriler).toEqual(expect.arrayContaining([['Zendesk', 'arti'], ['CRM', 'arti']]));
});

test('takim lideri TR: yoneticilik, tecil, rol ailesi', () => {
  const r = a('takim-lideri-tr');
  expect(bul(r.sartlar, 'deneyim')).toMatchObject({ deger: { minYil: 5, alan: 'çağrı merkezi' } });
  expect(bul(r.sartlar, 'yoneticilik')).toMatchObject({ deger: { minYil: 2 }, guc: 'olmazsa-olmaz' });
  expect(bul(r.sartlar, 'askerlik')!.deger).toEqual({ tecilKabul: true });
  expect(bul(r.sartlar, 'dil')!.deger).toMatchObject({ seviye: 'B2' });
  expect([r.rolAilesi, r.alanAilesi]).toEqual(['supervizor', 'musteri-hizmetleri']);
});

test('satis TR: en dusuk derece, ehliyet, konum, hafta sonu', () => {
  const s = a('satis-tr').sartlar;
  expect(bul(s, 'egitim')!.deger).toEqual({ derece: 'lise' });
  expect(bul(s, 'ehliyet')!.deger).toEqual({ sinif: 'B' });
  expect(bul(s, 'konum')!.deger).toEqual({ sehir: 'İstanbul' });
  expect(bul(s, 'calisma-duzeni')!.deger).toEqual({ duzen: 'hafta-sonu' });
});

test('aralik alt siniri ve isaret kelimeleri', () => {
  const s = cikar("Requirements:\n3-5 yıl müşteri hizmetleri deneyimi\nBachelor's degree preferred\nMust have Salesforce experience");
  expect(bul(s, 'deneyim')!.deger.minYil).toBe(3);
  expect(bul(s, 'egitim')!.guc).toBe('arti');
  expect(s.find(x => x.tur === 'beceri' && x.deger.terim === 'Salesforce')!.guc).toBe('olmazsa-olmaz');
});

test('sorumluluk bolumundeki cumle sart degildir', () => {
  expect(cikar('Responsibilities:\nManage a team of 10 agents\nRequirements:\n1+ years of experience').filter(x => x.tur === 'yoneticilik')).toHaveLength(0);
});

test('kelimeler: sart cumlesi 2 kat, sozluk disi oneriler', () => {
  const r = ilanAnalizEt('Requirements:\nExperience with Zendesk and Freshdesk.\nResponsibilities:\nAnswer customer emails using our CRM.');
  expect(r.kelimeler.find(k => k.terim === 'Zendesk')!.agirlik).toBe(2);
  expect(r.kelimeler.find(k => k.terim === 'CRM')!.agirlik).toBe(1);
  expect(r.sozlukDisi).toContain('Freshdesk');
});

test('sartsiz ilan', () => {
  const r = ilanAnalizEt('Customer Support Agent\nWe are hiring!');
  expect(r.sartlar.filter(s => s.guc === 'olmazsa-olmaz')).toEqual([]);
  expect(r.kelimeler.map(k => k.kaynak)).toContain('unvan');
});

test('kullanici duzeltmeleri ve kararli kimlik', () => {
  const r = a('musteri-hizmetleri-en');
  const e = bul(r.sartlar, 'egitim')!;
  const d = duzeltmeleriUygula(r, { ...BOS_DUZELTME, degisenSartlar: { [e.id]: { guc: 'arti' } }, silinenKelimeler: ['Zendesk'], eklenenKelimeler: ['Freshdesk'] });
  expect(bul(d.sartlar, 'egitim')).toMatchObject({ guc: 'arti', kullaniciDuzeltti: true });
  expect(d.kelimeler.map(k => k.terim)).not.toContain('Zendesk');
  expect(d.kelimeler.find(k => k.terim === 'Freshdesk')!.kaynak).toBe('kullanici');
  expect(a('musteri-hizmetleri-en').sartlar.map(s => s.id)).toEqual(r.sartlar.map(s => s.id));
});
