import { akisiCalistir, type Girdiler } from '../../src/motor/akis';
import { cvOku } from '../../src/motor/cvOku';
import { BOS_DUZELTME } from '../../src/motor/ilan/analiz';
import { cvPdfUret } from '../../ornekler/ornekCv';
import { BUGUN, fontlar, ilanMetni, pdfjs } from '../yardimci';

const girdi = async (ilanId: string): Promise<Girdiler> => ({
  cv: await cvOku({ ad: 'canva-benzeri.pdf', veri: await cvPdfUret('canva-benzeri', fontlar) }, pdfjs),
  ilanMetni: ilanMetni(ilanId),
  kullaniciBilgileri: {},
  ilanDuzeltmeleri: BOS_DUZELTME,
  seciliOkuyucu: 'akilli',
});

test('ornekle dene: canva CV + musteri hizmetleri EN (dil farki varsayima dayali: risk)', async () => {
  const s = akisiCalistir(await girdi('musteri-hizmetleri-en'), BUGUN);
  expect(s.rapor!.kapilar.map(k => [k.no, k.durum])).toEqual([[1, 'risk'], [2, 'yakinda'], [3, expect.any(String)], [4, 'yakinda']]);
  const degistirebilir = s.rapor!.degistirebileceklerin.map(d => d.metin).join(' ');
  expect(degistirebilir).toContain('İngilizce');
  expect(degistirebilir).toContain('vardiya');
  expect(s.rapor!.degistiremeyeceklerin.join(' ')).not.toContain('İngilizce');
  expect(s.rapor!.kapilar[0].nedenler.find(n => n.metin.startsWith('İngilizce'))!.etiket).toBe('varsayim');
  expect(s.rapor!.okumaUyarilari.map(u => u.kod)).toContain('yapisik-kelime');
  expect(s.kapi3!.atsFormu.find(f => f.alan === 'Ad')!.basit).toBe('SKILLS');
});

test('ornekle dene: canva CV + takim lideri TR (yoneticilik kesin takildi)', async () => {
  const s = akisiCalistir(await girdi('takim-lideri-tr'), BUGUN);
  expect(s.rapor!.kapilar[0].durum).toBe('elendi');
  expect(s.rapor!.kapilar[2].ozet.startsWith('1. kapıyı geçseydin')).toBe(true);
  expect(s.rapor!.degistiremeyeceklerin.join(' ')).toContain('Ekip yönetimi');
});

test('CV yokken ilan yine analiz edilir', () => {
  const s = akisiCalistir({ cv: null, ilanMetni: ilanMetni('satis-tr'), kullaniciBilgileri: {}, ilanDuzeltmeleri: BOS_DUZELTME, seciliOkuyucu: 'akilli' }, BUGUN);
  expect(s.ilan).not.toBeNull();
  expect(s.rapor).toBeNull();
});

test('ayni girdiler ayni sonuc', async () => {
  const g = await girdi('takim-lideri-tr');
  expect(JSON.stringify(akisiCalistir(g, BUGUN))).toBe(JSON.stringify(akisiCalistir(g, BUGUN)));
});
