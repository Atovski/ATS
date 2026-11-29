// Motorun ortak tipleri. Görevler ilerledikçe bu dosya büyür.

/** Her rakamın ve sonucun yanında gösterilen kaynak etiketi. */
export type Etiket = 'gercek' | 'simulasyon' | 'varsayim';

/** CV metnini çıkaran üç okuyucu: dosya sırası, konum sırası, sütun ve blok farkında. */
export type Okuyucu = 'basit' | 'satir' | 'akilli';

/** Bir değerin hangi okuyucunun hangi satırlarından, hangi kuralla bulunduğu. */
export interface Kaynak {
  okuyucu: Okuyucu;
  satirlar: number[];
  kural: string;
}

export interface Alan<T> {
  deger: T | null;
  kaynak?: Kaynak;
  guven: 'yuksek' | 'orta' | 'dusuk';
}

export interface Sonuc<T> {
  deger: T;
  /** İnsan için tek cümle. */
  neden: string;
  /** Hangi kural çalıştı. */
  kural: string;
  etiket: Etiket;
  kaynak?: Kaynak;
}

/** Metin içindeki karakter aralığı: [bas, son). */
export interface Aralik {
  bas: number;
  son: number;
}

// ---- PDF (Görev 3) ----

/** pdf.js'in verdiği bir metin öğesi. Koordinatlar PDF birimi (pt), orijin sol alt köşe. */
export interface MetinOgesi {
  /** Dosya (içerik akışı) sırası, belge genelinde 0'dan başlar. */
  id: number;
  metin: string;
  x: number;
  /** Taban çizgisi. */
  y: number;
  genislik: number;
  yukseklik: number;
  punto: number;
  font: string;
  sayfa: number;
}

export interface PdfSayfasi {
  no: number;
  genislik: number;
  yukseklik: number;
  ogeler: MetinOgesi[];
}

export interface PdfBelgesi {
  sayfalar: PdfSayfasi[];
}

// ---- Okuyucular ve uyarılar (Görev 4) ----

export interface Kutu {
  x: number;
  /** Alt kenar (PDF koordinatı, orijin sol alt). */
  y: number;
  genislik: number;
  yukseklik: number;
}

export interface OkunanSatir {
  /** 1'den başlayan okuma sırası. */
  no: number;
  metin: string;
  sayfa: number;
  /** Satırın PDF'teki kutusu; DOCX satırlarında yok. */
  kutu?: Kutu;
  ogeIdleri: number[];
  punto?: number;
}

export interface OkumaSonucu {
  okuyucu: Okuyucu;
  satirlar: OkunanSatir[];
  metin: string;
  sayfaSayisi: number;
  /** Akıllı okuyucunun sütunlara ayırdığı sayfalar. */
  sutunluSayfalar: number[];
}

export type UyariKodu =
  | 'metin-katmani-yok'
  | 'okuma-sirasi'
  | 'yapisik-kelime'
  | 'etiket-kopuk'
  | 'iletisim-eksik'
  | 'bozuk-karakter'
  | 'iki-sutun'
  | 'tekrar-eden-ust-alt'
  | 'uzun-cv'
  | 'docx-kayip';

export interface Uyari {
  kod: UyariKodu;
  onem: 'kritik' | 'uyari' | 'bilgi';
  baslik: string;
  /** Bu CV'de ne oldu. */
  ne: string;
  /** Neden önemli. */
  neden: string;
  /** Ne yapmalı. */
  oneri: string;
  okuyucu?: Okuyucu;
  ornekler: string[];
}

// ---- CV alanları (Görev 6) ----

export interface AyYil {
  yil: number;
  /** 1–12; yalnız yıl yazıyorsa null. */
  ay: number | null;
}

export interface TarihAraligi {
  bas: AyYil;
  bit: AyYil | 'halen';
  ham: string;
}

export interface Is {
  unvan: string;
  sirket: string | null;
  tarih: TarihAraligi | null;
  maddeler: string[];
  /** Okumadaki satır numaraları. */
  satirlar: number[];
}

export type EgitimDerecesi = 'lise' | 'on-lisans' | 'lisans' | 'yuksek-lisans' | 'doktora';

export interface Egitim {
  okul: string | null;
  derece: EgitimDerecesi | null;
  bolum: string | null;
  tarih: TarihAraligi | null;
  devamEdiyor: boolean;
  ham: string;
}

export type CefrSeviye = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface DilBilgisi {
  /** Katlanmış Türkçe ad: 'ingilizce', 'turkce'… */
  dil: string;
  seviye: CefrSeviye | null;
  ham: string;
  belirsiz: boolean;
  eslemeNotu: string;
}

export type AskerlikDurumu = 'tamamlandi' | 'muaf' | 'tecilli' | 'yapilmadi' | 'gecerli-degil';

export type BolumTuru =
  | 'ozet'
  | 'deneyim'
  | 'egitim'
  | 'beceriler'
  | 'diller'
  | 'sertifikalar'
  | 'projeler'
  | 'basarilar'
  | 'gonulluluk'
  | 'referanslar'
  | 'iletisim'
  | 'kisisel'
  | 'ilgi-alanlari';

export interface Bolum {
  tur: BolumTuru | 'baslangic';
  baslik: string | null;
  satirlar: OkunanSatir[];
}

// ---- Deneyim ve aday kaydı (Görev 7) ----

export interface Bosluk {
  bas: AyYil;
  bit: AyYil | 'bugun';
  ay: number;
  /** 6 aydan uzunsa. */
  uyari: boolean;
}

/** ATS'nin veritabanına yazacağı kayıt; her okuyucu için ayrı çıkar. */
export interface AdayKaydi {
  okuyucu: Okuyucu;
  isim: Alan<string>;
  eposta: Alan<string>;
  telefon: Alan<string>;
  sehir: Alan<string>;
  linkedin: Alan<string>;
  ozet: Alan<string>;
  isler: Is[];
  egitim: Egitim[];
  beceriler: string[];
  diller: DilBilgisi[];
  ehliyet: Alan<{ sinif: string }>;
  askerlik: Alan<AskerlikDurumu>;
  bolumler: Bolum[];
  toplamDeneyimAy: number;
  bosluklar: Bosluk[];
  yoneticilik: { ay: number; isler: number[]; ekipBuyuklugu: number | null };
  metin: string;
}

// ---- İlan üst bilgisi (Görev 8) ----

export type CalismaModeli = 'ofiste' | 'hibrit' | 'uzaktan';

export type BasvuruSayisi =
  | { tur: 'kesin'; sayi: number }
  | { tur: 'fazla'; alt: number }
  | { tur: 'az'; ust: number }
  | null;

export interface IlanUstBilgi {
  unvan: string | null;
  sirket: string | null;
  konum: string | null;
  sehir: string | null;
  model: CalismaModeli | null;
  calismaTipi: string | null;
  kidem: string | null;
  /** İlan yayınlanalı kaç gün oldu. */
  yasGun: number | null;
  basvuru: BasvuruSayisi;
  kolayBasvuru: boolean;
}

export interface IlanIstatistik {
  ad: string;
  yuzde: number;
  ham: string;
}
