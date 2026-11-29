import { akilliOku, basitOku, satirOku } from '../../src/motor/pdf/okuyucular';
import { okumaUyarilari } from '../../src/motor/pdf/uyarilar';
import type { PdfBelgesi } from '../../src/motor/tipler';
import { belge, oge } from '../yardimci';

const kod = (b: PdfBelgesi) => okumaUyarilari(b, { basit: basitOku(b), satir: satirOku(b), akilli: akilliOku(b) }).map(u => u.kod);

test('uyarilar: metin yok, etiket kopuk, bozuk karakter, uzun cv', () => {
  expect(kod(belge([]))).toContain('metin-katmani-yok');
  expect(kod(belge([oge('LinkedIn:', 50, 700), oge('Skills', 50, 680), oge('linkedin.com/in/x', 50, 300)]))).toContain('etiket-kopuk');
  expect(kod(belge([oge('Customer  service and more text here', 50, 700)]))).toContain('bozuk-karakter');
  expect(kod(belge([oge('a', 50, 700, 10, 1), oge('b', 50, 700, 10, 2), oge('c', 50, 700, 10, 3)], 3))).toContain('uzun-cv');
});

test('blok blok asagidan yukari okuma da okuma sirasi uyarisi verir', () => {
  // Gerçek tasarım araçlarındaki gibi: bloklar aşağıdan yukarı, blok içindeki satırlar yukarıdan aşağı yazılmış.
  const blok = (baslik: string, y: number) => [0, 1, 2, 3, 4].map(i => oge(i === 0 ? baslik : `${baslik} satiri ${i} ile biraz daha uzun metin`, 50, y - i * 14));
  const b = belge([...blok('SKILLS', 260), ...blok('EDUCATION', 380), ...blok('EXPERIENCE', 520), ...blok('SUMMARY', 660)]);
  const uyarilar = okumaUyarilari(b, { basit: basitOku(b), satir: satirOku(b), akilli: akilliOku(b) });
  expect(uyarilar.filter(u => u.okuyucu === 'basit').map(u => u.kod)).toContain('okuma-sirasi');
  expect(uyarilar.filter(u => u.okuyucu === 'akilli').map(u => u.kod)).not.toContain('okuma-sirasi');
});
