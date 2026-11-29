// Hayali bir adayın CV'sini üç farklı düzende PDF olarak üretir. Hem testler hem "Örnekle dene"
// bu dosyayı kullanır. Kişi, şirketler ve iletişim bilgileri tamamen hayalidir.
//  - tek-sutun: temiz CV; dosya sırası görünüş sırasıyla aynı.
//  - iki-sutun: solda kenar çubuğu, sağda ana sütun; konuma göre sıralayan okuyucu sütunları karıştırır.
//  - canva-benzeri: görünüşü tek sütunla aynı ama dosya sırası aşağıdan yukarı; önce bütün bölüm
//    başlıkları, en son isim. Tarih unvandan önce çizilir, basit okuyucu ikisini yapıştırır.
import { PDFDocument, PageSizes, rgb, type PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

export type CvDuzeni = 'tek-sutun' | 'iki-sutun' | 'canva-benzeri';
export const CV_DUZENLERI: CvDuzeni[] = ['tek-sutun', 'iki-sutun', 'canva-benzeri'];

export const ORNEK_CV = {
  isim: 'DENİZ ÖRNEK',
  baslik: 'Customer Service Specialist',
  iletisim: ['deniz.ornek@example.com', '+90 555 000 00 00', 'İstanbul, Türkiye', 'linkedin.com/in/deniz-ornek-000'],
  ozet:
    'Customer service specialist with 6 years of experience in call center and live chat support. Calm under pressure, focused on first-contact resolution.',
  isler: [
    {
      unvan: 'Customer Support Specialist',
      sirket: 'Örnek Çağrı Merkezi A.Ş.',
      tarih: 'Mar 2022 – Feb 2026',
      maddeler: [
        'Handled 60+ customer requests per day via phone, e-mail and live chat.',
        'Tracked tickets in Zendesk and Salesforce CRM.',
        'Kept CSAT above 92% for six consecutive months.',
      ],
    },
    {
      unvan: 'Call Center Agent',
      sirket: 'Hayali Telekom A.Ş.',
      tarih: 'Sep 2019 – Jan 2022',
      maddeler: [
        'Resolved billing and technical issues for mobile customers.',
        'Trained 5 new agents on call scripts and quality standards.',
      ],
    },
  ],
  egitim: { okul: 'Örnek Üniversitesi', derece: "Bachelor's Degree, Business Administration", tarih: '2015 – 2019' },
  diller: ['Turkish — Native', 'English — Professional Working Proficiency'],
  beceriler: ['Customer Service', 'Complaint Handling', 'Zendesk', 'Salesforce CRM', 'MS Excel', 'Live Chat', 'Problem Solving', 'Communication'],
  ehliyet: 'Driving License: B',
};

type Rol = 'isim' | 'baslik' | 'iletisim' | 'bolum' | 'unvan' | 'tarih' | 'sirket' | 'madde' | 'metin';

interface Cizim {
  metin: string;
  x: number;
  y: number;
  boyut: number;
  kalin: boolean;
  rol: Rol;
}

interface GomuluFontlar {
  normal: PDFFont;
  kalin: PDFFont;
}

function sar(metin: string, font: PDFFont, boyut: number, genislik: number): string[] {
  const satirlar: string[] = [];
  let satir = '';
  for (const kelime of metin.split(/\s+/)) {
    const aday = satir ? `${satir} ${kelime}` : kelime;
    if (satir && font.widthOfTextAtSize(aday, boyut) > genislik) {
      satirlar.push(satir);
      satir = kelime;
    } else {
      satir = aday;
    }
  }
  if (satir) satirlar.push(satir);
  return satirlar;
}

/** Bir sütunu yukarıdan aşağı dizen küçük yardımcı. */
class Sutun {
  readonly cizimler: Cizim[] = [];
  constructor(
    private readonly f: GomuluFontlar,
    private readonly sol: number,
    private readonly sag: number,
    public y: number,
    private readonly boyut: number,
    private readonly aralik: number,
  ) {}

  yaz(metin: string, rol: Rol, secenek: { boyut?: number; kalin?: boolean; x?: number } = {}) {
    this.cizimler.push({ metin, x: secenek.x ?? this.sol, y: this.y, boyut: secenek.boyut ?? this.boyut, kalin: secenek.kalin ?? false, rol });
  }

  satir(metin: string, rol: Rol = 'metin') {
    this.yaz(metin, rol);
    this.y -= this.aralik;
  }

  paragraf(metin: string) {
    for (const s of sar(metin, this.f.normal, this.boyut, this.sag - this.sol)) this.satir(s);
  }

  madde(metin: string) {
    const parcalar = sar(metin, this.f.normal, this.boyut, this.sag - this.sol - 10);
    parcalar.forEach((s, i) => {
      if (i === 0) this.yaz(`• ${s}`, 'madde');
      else this.yaz(s, 'madde', { x: this.sol + 10 });
      this.y -= this.aralik;
    });
  }

  bolum(baslik: string, bosluk: number) {
    this.y -= bosluk;
    this.yaz(baslik, 'bolum', { boyut: 11.5, kalin: true });
    this.y -= this.aralik + 3;
  }

  /** Solda kalın metin, sağa yaslı tarih; ikisi aynı taban çizgisinde. */
  tarihliSatir(sol: string, tarih: string, rol: Rol) {
    this.yaz(sol, rol, { boyut: this.boyut + 0.5, kalin: true });
    const genislik = this.f.normal.widthOfTextAtSize(tarih, this.boyut);
    this.yaz(tarih, 'tarih', { x: this.sag - genislik });
    this.y -= this.aralik;
  }

  is(is: (typeof ORNEK_CV.isler)[number]) {
    this.tarihliSatir(is.unvan, is.tarih, 'unvan');
    this.satir(is.sirket, 'sirket');
    for (const m of is.maddeler) this.madde(m);
    this.y -= 6;
  }
}

function tekSutunCizimleri(f: GomuluFontlar): Cizim[] {
  const s = new Sutun(f, 50, 545, 780, 10, 14);
  s.yaz(ORNEK_CV.isim, 'isim', { boyut: 22, kalin: true });
  s.y -= 22;
  s.yaz(ORNEK_CV.baslik, 'baslik', { boyut: 11 });
  s.y -= 16;
  s.yaz(ORNEK_CV.iletisim.join(' · '), 'iletisim', { boyut: 9 });
  s.y -= 12;
  s.bolum('SUMMARY', 12);
  s.paragraf(ORNEK_CV.ozet);
  s.bolum('EXPERIENCE', 10);
  for (const is of ORNEK_CV.isler) s.is(is);
  s.bolum('EDUCATION', 6);
  s.tarihliSatir(ORNEK_CV.egitim.okul, ORNEK_CV.egitim.tarih, 'sirket');
  s.satir(ORNEK_CV.egitim.derece);
  s.bolum('LANGUAGES', 10);
  for (const d of ORNEK_CV.diller) s.satir(d);
  s.bolum('SKILLS', 10);
  s.paragraf(ORNEK_CV.beceriler.join(', '));
  s.satir(ORNEK_CV.ehliyet);
  return s.cizimler;
}

function ikiSutunCizimleri(f: GomuluFontlar): Cizim[] {
  const ust: Cizim[] = [
    { metin: ORNEK_CV.isim, x: 40, y: 790, boyut: 22, kalin: true, rol: 'isim' },
    { metin: ORNEK_CV.baslik, x: 40, y: 768, boyut: 11, kalin: false, rol: 'baslik' },
  ];
  // Kenar çubuğu ve ana sütun farklı punto ve satır aralığıyla yazılır; ilk başlıkları aynı hizada.
  const kenar = new Sutun(f, 40, 200, 730, 9.5, 14);
  kenar.bolum('CONTACT', 0);
  for (const i of ORNEK_CV.iletisim) kenar.satir(i, 'iletisim');
  kenar.bolum('SKILLS', 12);
  for (const b of ORNEK_CV.beceriler) kenar.satir(b);
  kenar.satir(ORNEK_CV.ehliyet);
  kenar.bolum('LANGUAGES', 12);
  for (const d of ORNEK_CV.diller) kenar.paragraf(d);

  const ana = new Sutun(f, 230, 555, 730, 10, 15.5);
  ana.bolum('SUMMARY', 0);
  ana.paragraf(ORNEK_CV.ozet);
  ana.bolum('EXPERIENCE', 10);
  for (const is of ORNEK_CV.isler) ana.is(is);
  ana.bolum('EDUCATION', 6);
  ana.tarihliSatir(ORNEK_CV.egitim.okul, ORNEK_CV.egitim.tarih, 'sirket');
  ana.satir(ORNEK_CV.egitim.derece);

  return [...ust, ...kenar.cizimler, ...ana.cizimler];
}

/** Görünüş aynı kalır, dosya sırası değişir: önce başlıklar aşağıdan yukarı, sonra içerik aşağıdan yukarı. */
function canvaSirasi(cizimler: Cizim[]): Cizim[] {
  const basliklar = cizimler.filter(c => c.rol === 'bolum').sort((a, b) => a.y - b.y);
  const icerik = cizimler
    .filter(c => c.rol !== 'bolum')
    .sort((a, b) => a.y - b.y || (a.rol === 'tarih' ? -1 : b.rol === 'tarih' ? 1 : 0));
  return [...basliklar, ...icerik];
}

const SABIT_TARIH = new Date('2026-01-01T00:00:00Z');

export async function cvPdfUret(duzen: CvDuzeni, fontlar: { normal: Uint8Array; kalin: Uint8Array }): Promise<Uint8Array> {
  const belge = await PDFDocument.create();
  belge.registerFontkit(fontkit);
  const f: GomuluFontlar = {
    normal: await belge.embedFont(fontlar.normal, { subset: true }),
    kalin: await belge.embedFont(fontlar.kalin, { subset: true }),
  };
  const sayfa = belge.addPage(PageSizes.A4);
  const cizimler =
    duzen === 'iki-sutun' ? ikiSutunCizimleri(f) : duzen === 'canva-benzeri' ? canvaSirasi(tekSutunCizimleri(f)) : tekSutunCizimleri(f);
  for (const c of cizimler) {
    sayfa.drawText(c.metin, {
      x: c.x,
      y: c.y,
      size: c.boyut,
      font: c.kalin ? f.kalin : f.normal,
      color: c.rol === 'bolum' ? rgb(0.07, 0.3, 0.3) : rgb(0.12, 0.12, 0.12),
    });
  }
  belge.setTitle('Örnek CV (hayali aday)');
  belge.setCreator('ATS Röntgeni');
  belge.setProducer('ATS Röntgeni örnek üretici');
  belge.setCreationDate(SABIT_TARIH);
  belge.setModificationDate(SABIT_TARIH);
  return belge.save();
}

/** Metin katmanı olmayan PDF (taranmış CV'yi temsil eder). */
export async function bosPdfUret(): Promise<Uint8Array> {
  const belge = await PDFDocument.create();
  const sayfa = belge.addPage(PageSizes.A4);
  sayfa.drawRectangle({ x: 50, y: 600, width: 300, height: 150, color: rgb(0.8, 0.8, 0.8) });
  belge.setCreationDate(SABIT_TARIH);
  belge.setModificationDate(SABIT_TARIH);
  return belge.save();
}
