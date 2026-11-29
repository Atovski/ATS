import { atsFormu, kelimeRaporu, tutarlilik } from '../../src/motor/kapilar/kapi3';
import { cvdenBilgiler } from '../../src/motor/bilgiler';
import { ilanAnalizEt } from '../../src/motor/ilan/analiz';
import { adayKaydiOlustur } from '../../src/motor/cv/kayit';
import { akilliOku, basitOku } from '../../src/motor/pdf/okuyucular';
import type { KelimeGrubu } from '../../src/motor/tipler';
import { BUGUN, ilanMetni, okuma, ornekBelge, ornekKayit } from '../yardimci';

test('ornek CV + EN ilan: gruplar ve kapsama', async () => {
  const i = ilanAnalizEt(ilanMetni('musteri-hizmetleri-en'));
  const r = kelimeRaporu(i, akilliOku(await ornekBelge('canva-benzeri')));
  const grup = (g: KelimeGrubu) => r.satirlar.filter(s => s.grup === g).map(s => s.terim);
  expect(grup('birebir')).toEqual(expect.arrayContaining(['customer service', 'Zendesk', 'CRM']));
  expect(r.ozet.agirlikliKapsama).toBeGreaterThan(0.5);
  expect(r.dilFarki).toBeNull();
});

test('yapisik kelime eslesmeyi bozar', () => {
  const i = ilanAnalizEt('Requirements:\nExperience with Zendesk.');
  expect(kelimeRaporu(i, okuma(['Feb 2026Zendesk'])).satirlar.find(s => s.terim === 'Zendesk')!.grup).toBe('yanlis');
  expect(kelimeRaporu(i, okuma(['Feb 2026 Zendesk'])).satirlar.find(s => s.terim === 'Zendesk')!.grup).toBe('birebir');
});

test('TR ilan + EN CV: akilli eslestirici daha cok bulur', async () => {
  const i = ilanAnalizEt(ilanMetni('takim-lideri-tr'));
  const r = kelimeRaporu(i, akilliOku(await ornekBelge('tek-sutun')));
  expect(r.dilFarki).toMatchObject({ ilanDili: 'tr', cvDili: 'en' });
  expect(r.dilFarki!.akilliSayisi).toBeGreaterThan(r.dilFarki!.birebirSayisi);
});

test('ATS formu: basit okuyucu ismi SKILLS yazar', async () => {
  const b = await ornekBelge('canva-benzeri');
  const f = atsFormu(adayKaydiOlustur(basitOku(b), BUGUN), adayKaydiOlustur(akilliOku(b), BUGUN));
  expect(f.find(x => x.alan === 'Ad')).toMatchObject({ basit: 'SKILLS', akilli: 'DENİZ' });
  expect(f.find(x => x.alan === 'Soyad')!.akilli).toBe('ÖRNEK');
  expect(f.find(x => x.alan === 'Ad')!.sorun).toContain('basit okuyucu ilk satırı isim sayıyor');
});

test('tutarlilik: formda derece var, CV de yok', async () => {
  const k = await ornekKayit();
  const i = ilanAnalizEt(ilanMetni('takim-lideri-tr'));
  const cv = { ...cvdenBilgiler(k, i, BUGUN), egitim: { derece: null, devamEdiyor: false, bolum: null } };
  const bilgiler = { ...cv, egitim: { derece: 'lisans' as const, devamEdiyor: false, bolum: null } };
  expect(tutarlilik(bilgiler, cv).map(c => c.alan)).toContain('egitim');
});
