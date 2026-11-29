import { docxUret } from '../../ornekler/ornekDocx';
import { cvPdfUret } from '../../ornekler/ornekCv';
import { docxOku } from '../../src/motor/docx/oku';
import { cvOku } from '../../src/motor/cvOku';
import { fontlar, pdfjs } from '../yardimci';

test('ust bilgi yalniz tam okumada', async () => {
  const v = await docxUret({ ustBilgi: ['DENİZ ÖRNEK · deniz.ornek@example.com'], govde: ['SUMMARY', 'Customer service specialist.'] });
  const r = await docxOku(v);
  expect(r.basit.metin).not.toContain('deniz.ornek@example.com');
  expect(r.akilli.metin).toContain('deniz.ornek@example.com');
  expect(r.kayiplar).toEqual(['DENİZ ÖRNEK · deniz.ornek@example.com']);
});

test('cvOku: uzantiya gore yonlendirir', async () => {
  const d = await cvOku({ ad: 'cv.docx', veri: await docxUret({ govde: ['Deniz Örnek'], ustBilgi: ['x@example.com'] }) }, pdfjs);
  expect(d.tur).toBe('docx');
  expect(d.okumalar.satir).toBeUndefined();
  expect(d.uyarilar.map(u => u.kod)).toContain('docx-kayip');
  const p = await cvOku({ ad: 'cv.PDF', veri: await cvPdfUret('tek-sutun', fontlar) }, pdfjs);
  expect(p.tur).toBe('pdf');
  expect(p.okumalar.satir).toBeDefined();
  await expect(cvOku({ ad: 'cv.txt', veri: new Uint8Array([1]) }, pdfjs)).rejects.toMatchObject({ kod: 'desteklenmiyor' });
  await expect(cvOku({ ad: 'cv.docx', veri: new Uint8Array([1, 2]) }, pdfjs)).rejects.toMatchObject({ kod: 'bozuk' });
});
