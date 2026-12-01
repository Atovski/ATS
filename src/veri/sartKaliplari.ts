// İlan şartı kalıpları (katlanmış metin üzerinde çalışır). Tasarım §6.4.
import type { SartGucu } from '../motor/tipler';

export type BolumTipi = 'sart' | 'sorumluluk' | 'yan-hak' | 'genel';

/** İlan içi bölüm başlıkları → bölüm tipi ve (varsa) bölüm gücü. */
export const ILAN_BOLUMLERI: { tip: BolumTipi; guc: SartGucu | null; basliklar: string[] }[] = [
  { tip: 'sart', guc: 'olmazsa-olmaz', basliklar: ['minimum qualifications', 'basic qualifications', 'required qualifications', 'must have', 'must haves', 'requirements must have'] },
  { tip: 'sart', guc: 'arti', basliklar: ['preferred qualifications', 'nice to have', 'nice to haves', 'bonus points', 'bonus', 'pluses', 'it s a plus', 'tercih sebepleri', 'tercih sebebi', 'tercih nedenleri', 'arti olarak'] },
  {
    tip: 'sart',
    guc: null,
    basliklar: [
      'requirements', 'qualifications', 'what you ll need', 'what you need', 'who you are', 'what we re looking for', 'what we are looking for', 'what we look for',
      'skills and qualifications', 'requirements and qualifications', 'your profile', 'about you', 'job requirements', 'key requirements',
      'what you bring', 'what you ll bring', 'what you will bring', 'you bring', 'what we expect', 'what we expect from you', 'qualifications skills',
      'skills qualifications', 'required skills', 'requirements qualifications', 'who we re looking for', 'who we are looking for', 'ideal candidate',
      'aranan nitelikler', 'genel nitelikler', 'nitelikler', 'aranan ozellikler', 'adayda aranan nitelikler', 'aradigimiz nitelikler', 'beklentilerimiz', 'gereksinimler', 'is gereksinimleri',
      'sizden beklentilerimiz', 'sizden beklediklerimiz', 'aradigimiz ozellikler', 'aradigimiz yetkinlikler', 'aranan yetkinlikler', 'adaylarda aradigimiz ozellikler', 'adaylarda aranan nitelikler',
    ],
  },
  {
    tip: 'sorumluluk',
    guc: null,
    basliklar: [
      'responsibilities', 'key responsibilities', 'what you ll do', 'what you will do', 'your role', 'the role', 'your responsibilities', 'duties', 'role overview', 'job summary',
      'sorumluluklar', 'is tanimi', 'gorev tanimi', 'gorevler', 'temel sorumluluklar', 'is tanimi ve sorumluluklar', 'gorev ve sorumluluklar', 'neler yapacaksin',
    ],
  },
  {
    tip: 'yan-hak',
    guc: null,
    basliklar: [
      'what we offer', 'benefits', 'perks', 'why join us', 'we offer', 'what s in it for you', 'why us', 'perks benefits', 'benefits perks', 'we provide',
      'yan haklar', 'yan haklarimiz', 'neler sunuyoruz', 'size neler sunuyoruz', 'sizi neler bekliyor', 'sunduklarimiz', 'sagladigimiz imkanlar', 'size sunduklarimiz', 'neden biz',
    ],
  },
];

export const OLMAZSA_ISARETLERI = /(?<![a-z])(required|requirement|must|minimum|min\.?|at least|essential|mandatory|en az|sart|zorunlu|olmazsa olmaz)(?![a-z])/;
export const ARTI_ISARETLERI = /(?<![a-z])(preferred|a plus|nice to have|bonus|ideally|desirable|advantage|advantageous|tercihen|tercih sebebi(?:dir)?|tercih edilir|tercih edilecektir|tercih nedenidir|avantaj|avantajdir|arti)(?![a-z])/;

const SAYI_KELIMELERI = 'one|two|three|four|five|six|seven|eight|nine|ten|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on';
export const SAYI_DEGERI: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10,
};

/** "2+ years", "3-5 yıl", "at least two years", "5 yıllık". 1: sayı, 2: (varsa) üst sınır. */
export const YIL_KALIBI = new RegExp(
  `(?<![\\da-z])(\\d{1,2}|${SAYI_KELIMELERI})\\s*(?:\\+|plus)?\\s*(?:(?:-|–|—|to|ila|ile)\\s*(\\d{1,2})\\s*\\+?\\s*)?-?\\s*(?:years?|yrs?|yil(?:lik|dir|dan|in|i|a)?|sene(?:lik|den)?)(?![a-z])`,
  'g',
);

export const DENEYIM_KELIMESI = /(experience|deneyim|tecrube|background)/;

export const YONETIM_KALIBI = /(team management|people management|managing (?:a )?teams?|team lead(?:er|ing)?|supervis|leadership|management experience|ekip yonetim|takim yonetim|yoneticilik|yonetici olarak|liderlik|ekip lider|takim lider|personel yonetim)/;

export const GENEL_ALAN = /^(relevant|related|similar|ilgili|benzer|sektor|alanda|pozisyonda|is|work|professional|proven)?$/;

export const ASKERLIK_KALIBI = /(askerlik|military service)/;
export const TECIL_KALIBI = /(tecil|deferr|postpon)/;

export const EHLIYET_KALIBI = /(ehliyet|surucu belgesi|driver'?s?\s+licen[cs]e|driving licen[cs]e|arac kullan)/;
export const EHLIYET_SINIFI = /(?<![a-z0-9])([a-e][12]?)\s*sinifi|licen[cs]e\s*\(?\s*([a-e][12]?)\s*\)?(?![a-z0-9])/;

export const KONUM_KALIBI = /(ikamet|based in|located in|live in|living in|reside|relocat|tasinma|commut|ulasim|yakasinda|yakin oturan|must be in)/;

export const VARDIYA_KALIBI = /(vardiya|shift|rotational|rotating|night work|gece calis|24\/7)/;
export const HAFTA_SONU_KALIBI = /(hafta sonu|haftasonu|weekend)/;

/** Olumsuz çalışma düzeni ("No weekend work", "Hafta sonu izinli"): şart sayılmaz. */
export const OLUMSUZ_DUZEN =
  /(?:no|not|without|never|zero)\s+(?:\w+\s+){0,2}?(?:weekend|shift)|(?:weekends?|shifts?)\s+(?:off|free)|(?:hafta ?sonu|vardiya)\w*\s+(?:\w+\s+)?(?:yok|izinli|tatil|olmayan|degil)|vardiyasiz/;

/** Şirketin kendini anlattığı cümle ("15 yıllık tecrübemizle", "a company with 15 years of experience"). */
export const SIRKET_KENDI = /(?<![a-z])(we|our|company|founded|sirketimiz|firmamiz|kurulusumuz|kurulan|deneyimimiz|tecrubemiz|deneyimimizle|tecrubemizle|deneyimiyle|tecrubesiyle)(?![a-z])/;
/** Adaya seslenen cümle: şirket kelimesi geçse de şarttır. */
export const ADAYA_SESLENIS = /(?<![a-z])(you|your|candidate|candidates|aday|adaylar|adaylarda|siz|sizden)(?![a-z])/;
