import { gizlilikTara } from '../scripts/gizlilik-kontrol.mjs';

// Gerçek görünümlü adres ve numara kaynakta durmasın diye parçalardan kurulur (yoksa tarama bu dosyayı da yakalar).
const eposta = ['kisi', 'alan.invalid'].join('@');
const telefon = '+90 599 ' + '123 45 67';

test('gercek e-posta ve telefon yakalanir', () => {
  const b = gizlilikTara([{ yol: 'src/a.ts', icerik: `${eposta}\n${telefon}` }]);
  expect(b.map(x => [x.tur, x.satir])).toEqual([['e-posta', 1], ['telefon', 2]]);
});

test('ornek veriler serbest', () => {
  expect(gizlilikTara([{ yol: 'ornekler/ornekCv.ts', icerik: 'deniz.ornek@example.com +90 555 000 00 00 noreply@anthropic.com' }])).toEqual([]);
});

test('ornek klasoru disindaki PDF ve DOCX yakalanir', () => {
  expect(gizlilikTara([{ yol: 'cv.pdf', icerik: '' }, { yol: 'kisisel2/a.docx', icerik: '' }]).map(x => x.tur)).toEqual(['dosya', 'dosya']);
  expect(gizlilikTara([{ yol: 'public/ornekler/tek-sutun.pdf', icerik: '' }])).toEqual([]);
});
