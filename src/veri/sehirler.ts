// Türkiye'nin 81 ili ve sık geçen yurt dışı şehirleri. Katlanmış adla aranır, görünen adla yazılır.
import { katla } from '../motor/metin/katla';

export const ILLER = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın', 'Balıkesir',
  'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli',
  'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari',
  'Hatay', 'Isparta', 'Mersin', 'İstanbul', 'İzmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir',
  'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
  'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ', 'Tokat',
  'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van', 'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman',
  'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan', 'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce',
];

export const YURT_DISI_SEHIRLER = [
  'London', 'Londra', 'Berlin', 'Munich', 'Münih', 'Amsterdam', 'Paris', 'Dubai', 'Doha', 'Riyadh', 'Baku', 'Bakü',
  'Warsaw', 'Varşova', 'Lisbon', 'Lizbon', 'Madrid', 'Barcelona', 'Barselona', 'Dublin', 'Prague', 'Prag', 'Vienna', 'Viyana',
  'New York', 'Toronto', 'Tbilisi', 'Tiflis', 'Sofia', 'Sofya', 'Bucharest', 'Bükreş', 'Athens', 'Atina', 'Cyprus', 'Kıbrıs', 'Lefkoşa', 'Nicosia',
];

const ESANLAM: Record<string, string> = { istanbul: 'İstanbul', izmir: 'İzmir', icel: 'Mersin' };

const DIZIN = new Map<string, { ad: string; yurtDisi: boolean }>();
for (const ad of ILLER) DIZIN.set(katla(ad), { ad, yurtDisi: false });
for (const ad of YURT_DISI_SEHIRLER) DIZIN.set(katla(ad), { ad, yurtDisi: true });
for (const [k, ad] of Object.entries(ESANLAM)) DIZIN.set(k, { ad, yurtDisi: false });

const UZUNDAN_KISAYA = [...DIZIN.keys()].sort((a, b) => b.length - a.length);
const SEHIR_DESENI = new RegExp(`(?<![a-z])(${UZUNDAN_KISAYA.map(s => s.replace(/ /g, '\\s+')).join('|')})(?![a-z])`);

/** Metinde geçen ilk şehir: görünen adı ve yurt dışı olup olmadığı. */
export function sehirBul(metin: string): { ad: string; yurtDisi: boolean } | null {
  const m = katla(metin).match(SEHIR_DESENI);
  return m ? DIZIN.get(m[1].replace(/\s+/g, ' '))! : null;
}
