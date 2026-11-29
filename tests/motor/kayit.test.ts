import { adayKaydiOlustur } from '../../src/motor/cv/kayit';
import { akilliOku, basitOku } from '../../src/motor/pdf/okuyucular';
import { BUGUN, ornekBelge } from '../yardimci';

test('ornek CV: akilli kayit dogru', async () => {
  const k = adayKaydiOlustur(akilliOku(await ornekBelge('canva-benzeri')), BUGUN);
  expect(k.isim.deger).toBe('DENİZ ÖRNEK');
  expect(k.eposta.deger).toBe('deniz.ornek@example.com');
  expect(k.sehir.deger).toBe('İstanbul');
  expect(k.isler.map(i => i.unvan)).toEqual(['Customer Support Specialist', 'Call Center Agent']);
  expect(k.isler[0].sirket).toBe('Örnek Çağrı Merkezi A.Ş.');
  expect(k.toplamDeneyimAy).toBe(77);
  expect(k.bosluklar.at(-1)).toMatchObject({ ay: 9, bit: 'bugun' });
  expect(k.egitim[0].derece).toBe('lisans');
  expect(k.diller.find(d => d.dil === 'ingilizce')!.seviye).toBe('B2');
  expect(k.ehliyet.deger).toEqual({ sinif: 'B' });
  expect(k.askerlik.deger).toBeNull();
});

test('ornek CV: basit kayit ismi SKILLS sanir, isleri bulamaz', async () => {
  const k = adayKaydiOlustur(basitOku(await ornekBelge('canva-benzeri')), BUGUN);
  expect(k.isim).toMatchObject({ deger: 'SKILLS', kaynak: { okuyucu: 'basit', kural: 'ilk boş olmayan satır (basit okuyucu)' } });
  expect(k.isler).toEqual([]);
});
