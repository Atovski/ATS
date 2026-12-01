// Motorun ortak tipleri. Görevler ilerledikçe bu dosya büyür.
import type { EslesmeTuru } from './metin/eslestir';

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
  /** CEFR seviyesi doğrudan yazıyorsa true. */
  dogrudan: boolean;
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

// ---- Şartlar ve ilan analizi (Görev 9) ----

export type RolAilesi = 'musteri-hizmetleri' | 'supervizor' | 'dijital-pazarlama' | 'satis' | 'operasyon' | 'teknik-destek' | 'diger';

export type SartGucu = 'olmazsa-olmaz' | 'arti';

interface SartOrtak {
  id: string;
  guc: SartGucu;
  kaynakCumle: string;
  kural: string;
  kullaniciDuzeltti: boolean;
}

/** Tasarım §10'daki Sart; değeri türe göre daraltılmış. */
export type Sart = SartOrtak &
  (
    | { tur: 'deneyim'; deger: { minYil: number; alan: string | null; alanHam: string | null } }
    | { tur: 'yoneticilik'; deger: { minYil: number | null } }
    | { tur: 'egitim'; deger: { derece: EgitimDerecesi } }
    | { tur: 'dil'; deger: { dil: string; seviye: CefrSeviye; seviyeVarsayildi: boolean; eslendi?: boolean } }
    | { tur: 'askerlik'; deger: { tecilKabul: boolean } }
    | { tur: 'ehliyet'; deger: { sinif: string } }
    | { tur: 'konum'; deger: { sehir: string | null } }
    | { tur: 'calisma-duzeni'; deger: { duzen: 'vardiya' | 'hafta-sonu' } }
    | { tur: 'beceri' | 'kisisel-beceri'; deger: { terim: string } }
  );

export type SartTuru = Sart['tur'];

export interface AnahtarKelime {
  terim: string;
  agirlik: 1 | 2;
  kaynak: 'sozluk' | 'unvan' | 'alan' | 'kullanici';
  kaynakCumle: string | null;
}

export interface IlanAnalizi {
  ust: IlanUstBilgi;
  istatistikler: IlanIstatistik[];
  dil: 'tr' | 'en';
  aciklama: string;
  rolAilesi: RolAilesi;
  /** Deneyimin sayılacağı alan: süpervizör ilanında yönetilen işin ailesi. */
  alanAilesi: RolAilesi;
  rolNedeni: string;
  sartlar: Sart[];
  kelimeler: AnahtarKelime[];
  sozlukDisi: string[];
}

export interface IlanDuzeltmeleri {
  silinenSartlar: string[];
  eklenenSartlar: Sart[];
  degisenSartlar: Record<string, Partial<Pick<Sart, 'guc' | 'deger'>>>;
  eklenenKelimeler: string[];
  silinenKelimeler: string[];
}

// ---- Aday bilgileri formu (Görev 10) ----

/** LinkedIn eleme sorularının cevaplandığı, kişi düzeyindeki bilgiler. */
export interface AdayBilgileri {
  toplamDeneyimYil: number | null;
  /** Alan anahtarı → yıl ve sayılan işler (iş anahtarı → dahil mi). */
  alanDeneyimi: Record<string, { yil: number | null; isSecimi: Record<string, boolean> }>;
  yoneticilikYil: number | null;
  ekipBuyuklugu: number | null;
  egitim: { derece: EgitimDerecesi | null; devamEdiyor: boolean; bolum: string | null };
  sehir: string | null;
  tasinmayaAcik: boolean | null;
  /** eslendi: seviye bir ifadeden eşlendi (varsayım); kullanıcının kendi seçtiği seviyede yok. */
  diller: { dil: string; seviye: CefrSeviye | null; eslendi?: boolean }[];
  askerlik: AskerlikDurumu | null;
  ehliyet: { sinif: string | null; aktif: boolean | null };
  linkedinBasligi: string | null;
  vardiya: boolean | null;
  haftaSonu: boolean | null;
  basvuruGunu: number | null;
}

export type CvBilgileri = AdayBilgileri & {
  /** Alan anahtarı → CV'den sayılan işlerin anahtarları. */
  sayilanIsler: Record<string, string[]>;
};

export interface BilgiFarki {
  alan: keyof AdayBilgileri;
  form: string;
  cv: string;
  aciklama: string;
}

// ---- Kapı 1 (Görev 11) ----

/** belirsiz: sonuç, bir ifadeden eşlenen dil seviyesine (varsayım) dayanıyor. */
export type SoruDurumu = 'gecti' | 'takildi' | 'belirsiz' | 'bilgi-eksik';

export interface Kapi1Sorusu {
  sartId: string;
  tur: Sart['tur'];
  soru: string;
  istenen: string;
  cevap: string;
  durum: SoruDurumu;
  /** İstenene yakın kaldı ("5 yıl isteniyor, sende 4,5"). */
  yakin: boolean;
  /** Karar bir varsayıma (seviye eşlemesi) dayanıyor. */
  varsayim: boolean;
  neden: string;
  oneri: string;
  kaynakCumle: string;
}

export interface Kapi1Gorunum {
  durum: 'gecti' | 'elendi' | 'risk' | 'bilgi-eksik';
  sorular: Kapi1Sorusu[];
  ozet: string;
}

export interface Kapi1Sonucu {
  /** LinkedIn eleme soruları: form cevaplarına göre. */
  formGore: Kapi1Gorunum;
  /** Şirketin ATS'si aynı kuralı CV'den okuduğu alanlara uygularsa. */
  cvGore: Kapi1Gorunum;
  uyumsuzluklar: string[];
  etiket: 'gercek';
}

// ---- Kapı 3 (Görev 12) ----

/** Kelime raporu grubu; 'es-anlamli' grubu eş anlamlı, çeviri ve ekli eşleşmeleri toplar. */
export type KelimeGrubu = 'birebir' | 'es-anlamli' | 'yok' | 'yanlis';

export interface KelimeSatiri {
  terim: string;
  agirlik: 1 | 2;
  tur: EslesmeTuru;
  grup: KelimeGrubu;
  bulunan: string | null;
  konumlar: Aralik[];
  neden: string;
  olmazsaOlmaz: boolean;
}

export interface KelimeRaporu {
  okuyucu: Okuyucu;
  satirlar: KelimeSatiri[];
  ozet: { toplam: number; birebir: number; esAnlamli: number; agirlikliKapsama: number };
  dilFarki: { ilanDili: 'tr' | 'en'; cvDili: 'tr' | 'en' | 'karisik'; birebirSayisi: number; akilliSayisi: number } | null;
}

export interface AtsFormAlani {
  alan: string;
  basit: string | null;
  akilli: string | null;
  sorun: string | null;
}

export interface Celiski {
  alan: string;
  form: string;
  cv: string;
  neden: string;
}

export interface Kapi3Sonucu {
  rapor: KelimeRaporu;
  atsFormu: AtsFormAlani[];
  celiskiler: Celiski[];
  /** Kapı 1'de elendiyse sonuçlar "1. kapıyı geçseydin" diye gösterilir. */
  gecseydin: boolean;
  etiket: 'gercek';
}

// ---- Rapor (Görev 13) ----

export type KapiDurumu = 'gecti' | 'elendi' | 'risk' | 'bilgi-eksik' | 'yakinda';

export interface RaporKapisi {
  no: 1 | 2 | 3 | 4;
  ad: string;
  durum: KapiDurumu;
  ozet: string;
  nedenler: { metin: string; etiket: Etiket }[];
}

export interface Rapor {
  ilanBasligi: string;
  kapilar: RaporKapisi[];
  degistirebileceklerin: { metin: string; etki: string }[];
  degistiremeyeceklerin: string[];
  okumaUyarilari: Uyari[];
}
