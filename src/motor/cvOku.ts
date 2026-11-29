// CV dosyası için tek giriş noktası: uzantıya göre PDF ya da DOCX okuması ve uyarılar.
import type { OkumaSonucu, PdfBelgesi, Uyari } from './tipler';
import { CvOkumaHatasi, pdfOgeleriniCikar, type PdfjsKutuphanesi } from './pdf/cikar';
import { akilliOku, basitOku, satirOku } from './pdf/okuyucular';
import { docxKayipUyarisi, okumaUyarilari, uyarilariSirala } from './pdf/uyarilar';
import { docxOku } from './docx/oku';

export interface CvOkuma {
  tur: 'pdf' | 'docx';
  belge: PdfBelgesi | null;
  okumalar: { basit: OkumaSonucu; satir?: OkumaSonucu; akilli: OkumaSonucu };
  uyarilar: Uyari[];
}

export async function cvOku(dosya: { ad: string; veri: Uint8Array }, pdfjs: PdfjsKutuphanesi): Promise<CvOkuma> {
  const uzanti = dosya.ad.toLowerCase().split('.').pop() ?? '';
  if (uzanti !== 'pdf' && uzanti !== 'docx') throw new CvOkumaHatasi('desteklenmiyor', uzanti);
  if (dosya.veri.byteLength === 0) throw new CvOkumaHatasi('bos-dosya');

  if (uzanti === 'pdf') {
    const belge = await pdfOgeleriniCikar(dosya.veri, pdfjs);
    const okumalar = { basit: basitOku(belge), satir: satirOku(belge), akilli: akilliOku(belge) };
    return { tur: 'pdf', belge, okumalar, uyarilar: okumaUyarilari(belge, okumalar) };
  }

  const r = await docxOku(dosya.veri);
  const okumalar = { basit: r.basit, akilli: r.akilli };
  const uyarilar = okumaUyarilari(null, okumalar);
  if (r.kayiplar.length > 0) uyarilar.push(docxKayipUyarisi(r.kayiplar));
  return { tur: 'docx', belge: null, okumalar, uyarilar: uyarilariSirala(uyarilar) };
}
