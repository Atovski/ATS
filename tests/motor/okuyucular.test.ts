import { akilliOku, basitOku, satirOku } from '../../src/motor/pdf/okuyucular';
import { okumaUyarilari } from '../../src/motor/pdf/uyarilar';
import { belge, oge, ornekBelge } from '../yardimci';

test('tek sutun: uc okuyucu ayni metni verir', async () => {
  const b = await ornekBelge('tek-sutun');
  expect(basitOku(b).satirlar[0].metin).toBe('DENİZ ÖRNEK');
  expect(basitOku(b).metin).toBe(akilliOku(b).metin);
  expect(satirOku(b).metin).toBe(akilliOku(b).metin);
  expect(akilliOku(b).satirlar.some(s => s.metin.includes('Customer Support Specialist') && s.metin.includes('Mar 2022 – Feb 2026'))).toBe(true);
});

test('canva benzeri: basit asagidan yukari okur ve yapistirir', async () => {
  const b = await ornekBelge('canva-benzeri');
  const okumalar = { basit: basitOku(b), satir: satirOku(b), akilli: akilliOku(b) };
  expect(okumalar.basit.satirlar[0].metin).toBe('SKILLS');
  expect(okumalar.basit.metin).toContain('Feb 2026Customer Support Specialist');
  expect(okumalar.akilli.satirlar[0].metin).toBe('DENİZ ÖRNEK');
  const kodlar = okumaUyarilari(b, okumalar).filter(u => u.okuyucu === 'basit').map(u => u.kod);
  expect(kodlar).toEqual(expect.arrayContaining(['okuma-sirasi', 'yapisik-kelime']));
  expect(okumaUyarilari(b, okumalar).filter(u => u.okuyucu === 'akilli').map(u => u.kod)).not.toContain('okuma-sirasi');
});

test('iki sutun: satir okuyucu karistirir, akilli ayirir', async () => {
  const b = await ornekBelge('iki-sutun');
  expect(satirOku(b).satirlar.some(s => s.metin.includes('CONTACT') && s.metin.includes('SUMMARY'))).toBe(true);
  const a = akilliOku(b);
  expect(a.satirlar.some(s => s.metin.includes('CONTACT') && s.metin.includes('SUMMARY'))).toBe(false);
  const m = a.satirlar.map(s => s.metin);
  expect(m.indexOf('LANGUAGES')).toBeLessThan(m.indexOf('EXPERIENCE'));
  expect(a.sutunluSayfalar).toEqual([1]);
});

test('bitisik harf yalniz akilli okuyucuda acilir', () => {
  const b = belge([oge('oﬃce', 50, 700)]);
  expect(basitOku(b).metin).toBe('oﬃce');
  expect(akilliOku(b).metin).toBe('office');
});
