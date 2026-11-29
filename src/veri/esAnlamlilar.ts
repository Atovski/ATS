// Eş anlamlı grupları (Türkçe ↔ İngilizce). Akıllı eşleştirici bir terimi ararken grubundaki
// bütün ifadeleri de arar. Bir ifade yalnız bir grupta bulunur. Çok anlamlı kelimeler
// ("eğitim": hem öğrenim hem kurs) bilerek dışarıda bırakıldı.
import { katla } from '../motor/metin/katla';

export interface EsAnlamGrubu {
  id: string;
  tr: string[];
  en: string[];
}

export const ES_ANLAM_GRUPLARI: EsAnlamGrubu[] = [
  // Müşteri hizmetleri
  { id: 'musteri-hizmetleri', tr: ['müşteri hizmetleri', 'müşteri desteği', 'müşteri destek'], en: ['customer service', 'customer support', 'customer care'] },
  { id: 'cagri-merkezi', tr: ['çağrı merkezi'], en: ['call center', 'contact center', 'call centre', 'contact centre'] },
  { id: 'musteri-deneyimi', tr: ['müşteri deneyimi'], en: ['customer experience', 'CX'] },
  { id: 'musteri-temsilcisi', tr: ['müşteri temsilcisi', 'müşteri hizmetleri temsilcisi'], en: ['customer representative', 'customer service representative', 'customer service agent', 'customer support agent'] },
  { id: 'musteri-iliskileri', tr: ['müşteri ilişkileri'], en: ['customer relations'] },
  { id: 'crm', tr: ['müşteri ilişkileri yönetimi'], en: ['CRM', 'customer relationship management'] },
  { id: 'sikayet-yonetimi', tr: ['şikayet yönetimi', 'şikâyet yönetimi'], en: ['complaint management', 'complaint handling', 'complaint resolution'] },
  { id: 'canli-destek', tr: ['canlı destek', 'canlı sohbet'], en: ['live chat', 'live support'] },
  { id: 'talep-yonetimi', tr: ['talep yönetimi'], en: ['ticketing', 'ticket management'] },
  { id: 'musteri-memnuniyeti', tr: ['müşteri memnuniyeti'], en: ['customer satisfaction', 'CSAT'] },
  { id: 'nps', tr: [], en: ['NPS', 'net promoter score'] },
  { id: 'yardim-masasi', tr: ['yardım masası'], en: ['help desk', 'helpdesk', 'service desk'] },
  { id: 'teknik-destek', tr: ['teknik destek'], en: ['technical support', 'tech support', 'IT support'] },
  { id: 'kalite', tr: ['kalite kontrol', 'kalite güvence'], en: ['quality assurance', 'quality control', 'QA'] },
  { id: 'vardiya', tr: ['vardiya', 'vardiyalı çalışma'], en: ['shift work', 'shifts'] },
  // Süpervizör / takım lideri
  { id: 'takim-lideri', tr: ['takım lideri', 'ekip lideri'], en: ['team leader', 'team lead'] },
  { id: 'supervizor', tr: ['süpervizör', 'süpervizor'], en: ['supervisor'] },
  { id: 'ekip-yonetimi', tr: ['ekip yönetimi', 'takım yönetimi', 'personel yönetimi'], en: ['team management', 'people management', 'staff management'] },
  { id: 'liderlik', tr: ['liderlik'], en: ['leadership'] },
  { id: 'kocluk', tr: ['koçluk'], en: ['coaching'] },
  { id: 'performans-gostergeleri', tr: ['performans göstergeleri', 'performans göstergesi'], en: ['KPI', 'key performance indicators'] },
  { id: 'raporlama', tr: ['raporlama'], en: ['reporting'] },
  { id: 'proje-yonetimi', tr: ['proje yönetimi'], en: ['project management'] },
  { id: 'zaman-yonetimi', tr: ['zaman yönetimi'], en: ['time management'] },
  { id: 'operasyon', tr: ['operasyon'], en: ['operations'] },
  // Pazarlama
  { id: 'pazarlama', tr: ['pazarlama'], en: ['marketing'] },
  { id: 'dijital-pazarlama', tr: ['dijital pazarlama'], en: ['digital marketing', 'online marketing'] },
  { id: 'sosyal-medya', tr: ['sosyal medya'], en: ['social media'] },
  { id: 'sosyal-medya-yonetimi', tr: ['sosyal medya yönetimi'], en: ['social media management'] },
  { id: 'icerik-pazarlamasi', tr: ['içerik pazarlaması', 'içerik üretimi'], en: ['content marketing', 'content creation'] },
  { id: 'e-posta-pazarlamasi', tr: ['e-posta pazarlaması'], en: ['email marketing', 'e-mail marketing'] },
  { id: 'seo', tr: ['arama motoru optimizasyonu'], en: ['SEO', 'search engine optimization'] },
  { id: 'sem', tr: [], en: ['SEM', 'search engine marketing'] },
  { id: 'google-ads', tr: [], en: ['Google Ads', 'Google AdWords', 'AdWords'] },
  { id: 'meta-ads', tr: [], en: ['Meta Ads', 'Facebook Ads', 'Instagram Ads'] },
  { id: 'google-analytics', tr: [], en: ['Google Analytics', 'GA4'] },
  { id: 'e-ticaret', tr: ['e-ticaret'], en: ['e-commerce', 'ecommerce'] },
  // Satış
  { id: 'satis', tr: ['satış'], en: ['sales'] },
  { id: 'satis-temsilcisi', tr: ['satış temsilcisi', 'satış danışmanı'], en: ['sales representative', 'sales associate', 'sales consultant'] },
  { id: 'capraz-satis', tr: ['çapraz satış', 'ek satış'], en: ['cross-selling', 'cross selling', 'upselling', 'up-selling'] },
  // Araçlar
  { id: 'ms-office', tr: [], en: ['MS Office', 'Microsoft Office', 'Office 365', 'Microsoft 365'] },
  { id: 'excel', tr: [], en: ['Excel', 'MS Excel', 'Microsoft Excel'] },
  // Diller
  { id: 'ingilizce', tr: ['İngilizce'], en: ['English'] },
  { id: 'turkce', tr: ['Türkçe'], en: ['Turkish'] },
  { id: 'almanca', tr: ['Almanca'], en: ['German'] },
  { id: 'fransizca', tr: ['Fransızca'], en: ['French'] },
  { id: 'arapca', tr: ['Arapça'], en: ['Arabic'] },
  { id: 'rusca', tr: ['Rusça'], en: ['Russian'] },
  // Kişisel beceriler
  { id: 'iletisim', tr: ['iletişim', 'iletişim becerileri'], en: ['communication', 'communication skills'] },
  { id: 'problem-cozme', tr: ['problem çözme', 'sorun çözme'], en: ['problem solving', 'problem-solving'] },
  { id: 'takim-calismasi', tr: ['takım çalışması', 'ekip çalışması'], en: ['teamwork', 'team work', 'team player'] },
];

const DIZIN = new Map<string, EsAnlamGrubu>();
for (const grup of ES_ANLAM_GRUPLARI) {
  for (const ifade of [...grup.tr, ...grup.en]) {
    const anahtar = katla(ifade).replace(/[-\s]+/g, ' ').trim();
    if (!DIZIN.has(anahtar)) DIZIN.set(anahtar, grup);
  }
}

/** Terimin (katlanmış hâliyle) bulunduğu eş anlam grubu. */
export function esAnlamGrubu(terim: string): EsAnlamGrubu | undefined {
  return DIZIN.get(katla(terim).replace(/[-\s]+/g, ' ').trim());
}

/** Terimin grubundaki dili: 'tr' ya da 'en'; grupta yoksa null. */
export function grupDili(grup: EsAnlamGrubu, terim: string): 'tr' | 'en' | null {
  const k = katla(terim).replace(/[-\s]+/g, ' ').trim();
  const ayni = (x: string) => katla(x).replace(/[-\s]+/g, ' ').trim() === k;
  if (grup.tr.some(ayni)) return 'tr';
  if (grup.en.some(ayni)) return 'en';
  return null;
}

/** Terimleri eş anlam gruplarının bütün üyeleriyle genişletir (önce terimin kendisi). */
export function genislet(terimler: string[]): string[] {
  const sonuc: string[] = [];
  const gorulen = new Set<string>();
  for (const t of terimler) {
    const grup = esAnlamGrubu(t);
    for (const x of [t, ...(grup ? [...grup.tr, ...grup.en] : [])]) {
      const k = katla(x);
      if (!gorulen.has(k)) {
        gorulen.add(k);
        sonuc.push(x);
      }
    }
  }
  return sonuc;
}
