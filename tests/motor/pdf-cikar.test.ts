import { bosPdfUret } from '../../ornekler/ornekCv';
import { pdfOgeleriniCikar } from '../../src/motor/pdf/cikar';
import { ornekBelge, pdfjs } from '../yardimci';

test('tek sutun: ilk oge isim', async () => {
  const b = await ornekBelge('tek-sutun');
  expect(b.sayfalar).toHaveLength(1);
  expect(b.sayfalar[0].ogeler[0]).toMatchObject({ metin: 'DENİZ ÖRNEK', id: 0 });
  expect(b.sayfalar[0].ogeler[0].punto).toBeCloseTo(22, 0);
});

test('canva benzeri: dosya sirasi asagidan yukari', async () => {
  const o = (await ornekBelge('canva-benzeri')).sayfalar[0].ogeler;
  expect(o[0].metin).toBe('SKILLS');
  expect(o.at(-1)!.metin).toBe('DENİZ ÖRNEK');
});

test('gecersiz baytta CvOkumaHatasi', async () => {
  await expect(pdfOgeleriniCikar(new Uint8Array([1, 2, 3]), pdfjs)).rejects.toMatchObject({ kod: 'bozuk' });
  await expect(pdfOgeleriniCikar(new Uint8Array(), pdfjs)).rejects.toMatchObject({ kod: 'bos-dosya' });
});

test('metinsiz PDF bos oge listesi verir', async () => {
  expect((await pdfOgeleriniCikar(await bosPdfUret(), pdfjs)).sayfalar[0].ogeler).toEqual([]);
});
