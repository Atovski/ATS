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
