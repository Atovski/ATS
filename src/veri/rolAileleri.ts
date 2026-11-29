// Rol aileleri: unvan kalıpları, alan kelimeleri (deneyim için) ve beceri sözlükleri. Tasarım §6.4.
// Sözlükte olmayan terimler ilan analizinde "sözlük dışı" diye önerilir; kullanıcı ekleyebilir.
import type { RolAilesi } from '../motor/tipler';

export type { RolAilesi };

export interface RolAilesiTanimi {
  id: RolAilesi;
  ad: string;
  unvanKaliplari: string[];
  alanKelimeleri: string[];
  beceriler: string[];
}

export const ROL_AILELERI: RolAilesiTanimi[] = [
  {
    id: 'musteri-hizmetleri',
    ad: 'Müşteri hizmetleri / deneyimi',
    unvanKaliplari: ['customer service', 'customer support', 'customer experience', 'customer success', 'customer care', 'client services', 'call center', 'contact center', 'customer representative', 'CX', 'müşteri hizmetleri', 'müşteri deneyimi', 'müşteri temsilcisi', 'müşteri ilişkileri', 'çağrı merkezi'],
    alanKelimeleri: ['customer service', 'customer support', 'customer experience', 'customer care', 'client services', 'call center', 'contact center', 'müşteri hizmetleri', 'müşteri deneyimi', 'çağrı merkezi', 'customer relations'],
    beceriler: ['CRM', 'Zendesk', 'Salesforce', 'live chat', 'complaint handling', 'ticketing', 'customer satisfaction', 'NPS', 'MS Office', 'Excel', 'help desk', 'quality assurance'],
  },
  {
    id: 'supervizor',
    ad: 'Süpervizör / takım lideri',
    unvanKaliplari: ['team lead', 'team leader', 'supervisor', 'manager', 'head of', 'coordinator', 'lead', 'takım lideri', 'ekip lideri', 'süpervizör', 'yönetici', 'müdür', 'müdür yardımcısı', 'sorumlu', 'koordinatör'],
    alanKelimeleri: ['team management', 'people management', 'ekip yönetimi', 'takım yönetimi', 'leadership', 'liderlik', 'coaching', 'koçluk'],
    beceriler: ['KPI', 'reporting', 'coaching', 'performance management', 'workforce management', 'WFM', 'planning', 'project management', 'time management'],
  },
  {
    id: 'dijital-pazarlama',
    ad: 'Dijital pazarlama',
    unvanKaliplari: ['digital marketing', 'marketing', 'social media', 'performance marketing', 'growth', 'content', 'SEO', 'brand', 'pazarlama', 'dijital pazarlama', 'sosyal medya', 'içerik', 'marka'],
    alanKelimeleri: ['digital marketing', 'marketing', 'social media', 'performance marketing', 'dijital pazarlama', 'pazarlama', 'sosyal medya'],
    beceriler: ['Google Ads', 'Meta Ads', 'SEO', 'SEM', 'Google Analytics', 'content marketing', 'email marketing', 'social media management', 'Canva', 'Photoshop', 'HubSpot', 'A/B testing', 'copywriting', 'e-commerce'],
  },
  {
    id: 'satis',
    ad: 'Satış',
    unvanKaliplari: ['sales', 'account executive', 'account manager', 'business development', 'satış', 'satış temsilcisi', 'satış danışmanı', 'satış uzmanı', 'mağaza'],
    alanKelimeleri: ['sales', 'satış', 'retail', 'perakende', 'field sales', 'saha satış', 'business development'],
    beceriler: ['negotiation', 'müzakere', 'cross-selling', 'lead generation', 'cold calling', 'B2B', 'B2C', 'sales targets', 'satış hedefleri'],
  },
  {
    id: 'operasyon',
    ad: 'Operasyon',
    unvanKaliplari: ['operations', 'back office', 'logistics', 'supply chain', 'operasyon', 'lojistik', 'tedarik zinciri', 'planlama'],
    alanKelimeleri: ['operations', 'operasyon', 'back office', 'logistics', 'lojistik', 'supply chain', 'tedarik zinciri'],
    beceriler: ['SAP', 'ERP', 'process improvement', 'süreç iyileştirme', 'inventory', 'stok yönetimi', 'data entry', 'veri girişi'],
  },
  {
    id: 'teknik-destek',
    ad: 'Teknik destek',
    unvanKaliplari: ['technical support', 'IT support', 'help desk', 'helpdesk', 'service desk', 'support engineer', 'teknik destek', 'yardım masası'],
    alanKelimeleri: ['technical support', 'IT support', 'help desk', 'service desk', 'teknik destek', 'yardım masası'],
    beceriler: ['Windows', 'Active Directory', 'networking', 'troubleshooting', 'Jira', 'ITIL', 'Office 365', 'SQL'],
  },
  { id: 'diger', ad: 'Diğer', unvanKaliplari: [], alanKelimeleri: [], beceriler: [] },
];

export const ROL_AILESI_ADLARI = Object.fromEntries(ROL_AILELERI.map(r => [r.id, r.ad])) as Record<RolAilesi, string>;

/** Unvan kalıplarından süpervizör ilanında anahtar kelime olmaya yetecek kadar belirgin olanlar. */
export const BELIRGIN_YONETIM_UNVANLARI = ['team lead', 'team leader', 'supervisor', 'takım lideri', 'ekip lideri', 'süpervizör'];

export const KISISEL_BECERILER = [
  'communication', 'problem solving', 'teamwork', 'attention to detail', 'empathy', 'analytical thinking', 'multitasking',
  'iletişim', 'problem çözme', 'takım çalışması', 'ekip çalışması', 'empati', 'güler yüzlü', 'analitik düşünme', 'zaman yönetimi',
];
