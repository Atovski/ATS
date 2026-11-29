// Hafif ek ayıklama. Amaç kusursuz bir kök bulucu değil: "müşteri hizmetlerinde" ile
// "müşteri hizmetleri" eşleşsin, "excellence" ise "excel"e dönüşmesin. Tasarım §7.
// Girdi katlanmış (katla'dan geçmiş) tek kelimedir.

const EKLER = [
  'larinda', 'lerinde', 'larini', 'lerini', 'larina', 'lerine', 'lardan', 'lerden',
  'larin', 'lerin', 'lari', 'leri', 'lar', 'ler',
  'ndaki', 'ndeki', 'daki', 'deki', 'taki', 'teki',
  'nda', 'nde', 'dan', 'den', 'tan', 'ten', 'nin', 'nun', 'yla', 'yle',
  'da', 'de', 'ta', 'te', 'in', 'un', 'si', 'su', 'ya', 'ye', 'yi', 'yu',
  'i', 'u', 'a', 'e',
].sort((a, b) => b.length - a.length);

const EN_KISA_KOK = 4;
const AYIKLAMA_ESIGI = 5;
const EN_COK_TUR = 3;

export function kokBul(katli: string): string {
  let k = katli;
  // İngilizce çoğul: "customers" → "customer" ("process", "status", "analysis" dokunulmaz).
  if (k.length >= 4 && k.endsWith('s') && !/(ss|us|is)$/.test(k)) k = k.slice(0, -1);
  for (let tur = 0; tur < EN_COK_TUR && k.length > AYIKLAMA_ESIGI; tur++) {
    const ek = EKLER.find(e => k.endsWith(e) && k.length - e.length >= EN_KISA_KOK);
    if (!ek) break;
    k = k.slice(0, -ek.length);
  }
  return k;
}
