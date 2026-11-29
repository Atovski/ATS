#!/usr/bin/env node
// Commit öncesi kişisel veri taraması.
// Repo public olduğu için gerçek e-posta adresi, telefon numarası ya da örnek klasörü dışında bir
// CV dosyası (PDF/DOCX) commit'e girmesin diye çalışır.
//   npm run gizlilik            → commit'e eklenmiş (staged) dosyalar
//   npm run gizlilik -- --hepsi → git'in izlediği bütün dosyalar (CI bunu kullanır)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EPOSTA = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
const SERBEST_ALANLAR = /@(?:[A-Za-z0-9-]+\.)*(?:example\.(?:com|org|net)|users\.noreply\.github\.com|anthropic\.com)$/i;
const TELEFONLAR = [
  /(?<!\w)(?:\+90|0)?\s*5\d{2}\s*\d{3}\s*\d{2}\s*\d{2}(?!\d)/g,
  /(?<!\w)\+\d{1,3}(?:[\s-]?\d){8,}(?!\d)/g,
];
const ORNEK_KLASORLERI = ['ornekler/', 'public/ornekler/'];
const BELGE = /\.(pdf|docx?)$/i;

/**
 * @param {{ yol: string; icerik: string }[]} dosyalar
 * @returns {{ yol: string; satir: number; tur: 'e-posta' | 'telefon' | 'dosya'; eslesme: string }[]}
 */
export function gizlilikTara(dosyalar) {
  const bulgular = [];
  for (const { yol, icerik } of dosyalar) {
    const y = yol.replace(/\\/g, '/');
    if (BELGE.test(y)) {
      if (!ORNEK_KLASORLERI.some(k => y.startsWith(k))) bulgular.push({ yol: y, satir: 0, tur: 'dosya', eslesme: y });
      continue;
    }
    icerik.split(/\r?\n/).forEach((satir, i) => {
      for (const m of satir.matchAll(EPOSTA)) {
        if (!SERBEST_ALANLAR.test(m[0])) bulgular.push({ yol: y, satir: i + 1, tur: 'e-posta', eslesme: m[0] });
      }
      const alinan = [];
      for (const desen of TELEFONLAR) {
        for (const m of satir.matchAll(desen)) {
          const bas = m.index;
          const son = bas + m[0].length;
          if (alinan.some(([b, s]) => bas < s && son > b)) continue;
          alinan.push([bas, son]);
          // Rakamlarında art arda 6 sıfır olan numara hayalidir (örneklerdeki +90 555 000 00 00 gibi).
          if (/0{6}/.test(m[0].replace(/\D/g, ''))) continue;
          bulgular.push({ yol: y, satir: i + 1, tur: 'telefon', eslesme: m[0].trim() });
        }
      }
    });
  }
  return bulgular;
}

function git(argumanlar) {
  return execFileSync('git', argumanlar, { maxBuffer: 64 * 1024 * 1024 });
}

function icerikOku(yol, hepsi) {
  if (path.basename(yol) === 'package-lock.json') return '';
  let veri;
  try {
    veri = hepsi ? readFileSync(yol) : git(['show', `:${yol}`]);
  } catch {
    return '';
  }
  return veri.includes(0) ? '' : veri.toString('utf8');
}

const dogrudanCalisti = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (dogrudanCalisti) {
  const hepsi = process.argv.includes('--hepsi');
  const liste = git(hepsi ? ['ls-files', '-z'] : ['diff', '--cached', '--name-only', '--diff-filter=ACM', '-z']).toString('utf8');
  const yollar = liste.split('\0').filter(Boolean);
  const bulgular = gizlilikTara(yollar.map(yol => ({ yol, icerik: icerikOku(yol, hepsi) })));
  if (bulgular.length > 0) {
    for (const b of bulgular) console.error(`${b.yol}:${b.satir} ${b.tur} ${b.eslesme}`);
    console.error(`\n${bulgular.length} olası kişisel veri bulundu. Commit'ten önce kontrol et.`);
    process.exit(1);
  }
  console.log(`Gizlilik kontrolü temiz (${yollar.length} dosya).`);
}
