// DOCX için iki okuma (tasarım §6.1):
//  - basit: mammoth ile sadece ana metin (bazı ATS'ler böyle okur).
//  - tam: JSZip ile belgenin XML'i; üst/alt bilgi, metin kutusu ve tablolar dahil.
// İkisinin farkı "bazı ATS'lerde kaybolur" diye işaretlenir.
import JSZip from 'jszip';
import mammoth from 'mammoth';
import type { OkumaSonucu, Okuyucu } from '../tipler';
import { CvOkumaHatasi } from '../pdf/cikar';
import { kelimelere } from '../metin/katla';

function okumaSonucu(okuyucu: Okuyucu, satirlar: string[]): OkumaSonucu {
  return {
    okuyucu,
    satirlar: satirlar.map((metin, i) => ({ no: i + 1, metin, sayfa: 1, ogeIdleri: [] })),
    metin: satirlar.join('\n'),
    sayfaSayisi: 1,
    sutunluSayfalar: [],
  };
}

function varliklariCoz(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

const temizSatirlar = (metin: string) =>
  metin
    .split('\n')
    .map(s => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

/**
 * Word XML'indeki paragrafları satırlara çevirir (DOM gerektirmez, Node'da da çalışır).
 * Metin kutuları paragrafın içinde iç içe paragraflar olarak durur; önce ayrılıp ayrı satır olarak eklenir.
 * mc:Fallback (eski Word için VML kopyası) atlanır, yoksa metin kutusu iki kez okunurdu.
 */
function xmlSatirlari(xml: string): string[] {
  const kutular: string[] = [];
  const govde = xml
    .replace(/<mc:Fallback\b[\s\S]*?<\/mc:Fallback>/g, '')
    .replace(/<w:txbxContent\b[^>]*>([\s\S]*?)<\/w:txbxContent>/g, (_, ic: string) => {
      kutular.push(ic);
      return '';
    });
  return [...paragrafSatirlari(govde), ...kutular.flatMap(paragrafSatirlari)];
}

function paragrafSatirlari(xml: string): string[] {
  const satirlar: string[] = [];
  for (const p of xml.matchAll(/<w:p[\s>][\s\S]*?<\/w:p>/g)) {
    let metin = '';
    for (const m of p[0].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\/>|<w:br\/>|<w:cr\/>/g)) {
      if (m[0].startsWith('<w:tab')) metin += ' ';
      else if (m[0].startsWith('<w:br') || m[0].startsWith('<w:cr')) metin += '\n';
      else metin += varliklariCoz(m[1]);
    }
    satirlar.push(...temizSatirlar(metin));
  }
  return satirlar;
}

/** mammoth tarayıcıda ArrayBuffer, Node'da (testlerde) Buffer bekler. */
function mammothGirdisi(veri: Uint8Array): { arrayBuffer: ArrayBuffer } {
  const NodeBuffer = (globalThis as { Buffer?: { from(v: Uint8Array): unknown } }).Buffer;
  if (NodeBuffer) return { buffer: NodeBuffer.from(veri) } as unknown as { arrayBuffer: ArrayBuffer };
  const kopya = veri.slice();
  return { arrayBuffer: kopya.buffer as ArrayBuffer };
}


export async function docxOku(veri: Uint8Array): Promise<{ basit: OkumaSonucu; akilli: OkumaSonucu; kayiplar: string[] }> {
  if (veri.byteLength === 0) throw new CvOkumaHatasi('bos-dosya');
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(veri.slice());
  } catch (hata) {
    throw new CvOkumaHatasi('bozuk', (hata as Error)?.message);
  }
  const dosyalar = Object.keys(zip.files);
  if (!dosyalar.includes('word/document.xml')) throw new CvOkumaHatasi('bozuk', 'word/document.xml yok');

  const bolumler = [
    ...dosyalar.filter(d => /^word\/header\d*\.xml$/.test(d)).sort(),
    'word/document.xml',
    ...dosyalar.filter(d => /^word\/footer\d*\.xml$/.test(d)).sort(),
  ];
  const tam: string[] = [];
  for (const d of bolumler) tam.push(...xmlSatirlari((await zip.file(d)?.async('string')) ?? ''));

  let basitMetin: string;
  try {
    basitMetin = (await mammoth.extractRawText(mammothGirdisi(veri))).value;
  } catch (hata) {
    throw new CvOkumaHatasi('bozuk', (hata as Error)?.message);
  }
  const basit = temizSatirlar(basitMetin);
  // Bir satır, kelimelerinin hepsi basit okumada da geçiyorsa kaybolmamıştır (satır bölünmesi farklı olabilir).
  const basitKelimeler = new Set(kelimelere(basit.join('\n')).map(k => k.katli));
  const kayiplar = tam.filter(s => kelimelere(s).some(k => !basitKelimeler.has(k.katli)));
  return { basit: okumaSonucu('basit', basit), akilli: okumaSonucu('akilli', tam), kayiplar };
}
