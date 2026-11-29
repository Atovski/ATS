// LinkedIn ilan sayfası kalıpları. İngilizce arayüz kalıpları gerçek sayfalardan; Türkçe arayüz
// kalıpları gerçek bir Türkçe sayfayla doğrulanana kadar deneyseldir (tasarım §6.4).

/** Açıklamanın başladığı satır. */
export const ACIKLAMA_BASI = /^(about the job|job description|iş ilanı hakkında|ilan hakkında|iş tanımı ve nitelikler)$/i;

/** Açıklamanın bittiği satırlar (sonrası şirket tanıtımı, benzer ilanlar vb.). */
export const ACIKLAMA_SONU = /^(set alert for similar jobs|about the company|similar jobs|people also viewed|more jobs|looking for talent\??|applicant insights|competitive intelligence.*|applicant education level|applicant seniority level|şirket hakkında|benzer ilanlar|benzer iş ilanları|başvuranlar hakkında bilgiler)$/i;

/** Sayfa çerçevesine ait satırlar: açıklamadan atılır, unvan ya da şirket sayılmaz. */
export const CERCEVE_SATIRI =
  /^(share|show more options|show more|show less|see more|… ?more|\.\.\. ?more|promoted by hirer.*|actively reviewing applicants|easy apply|apply|save|saved|set alert|try premium.*|retry premium.*|reactivate premium.*|meet the hiring team|message|follow|following|paylaş|daha fazla göster|daha az göster|kolay başvuru|başvur|kaydet|kaydedildi|aktif olarak başvuruları inceliyor|.*followers|.*takipçi)$/i;

export const MODEL_KALIPLARI: { model: 'ofiste' | 'hibrit' | 'uzaktan'; desen: RegExp }[] = [
  { model: 'ofiste', desen: /(?<![a-z])(on-site|onsite|on site|ofiste|iş yerinde)(?![a-z])/i },
  { model: 'hibrit', desen: /(?<![a-z])(hybrid|hibrit)(?![a-z])/i },
  { model: 'uzaktan', desen: /(?<![a-z])(remote|uzaktan)(?![a-z])/i },
];

export const CALISMA_TIPI = /(?<![a-z])(full-time|part-time|contract|temporary|internship|volunteer|tam zamanlı|yarı zamanlı|sözleşmeli|geçici|stajyer|staj)(?![a-z])/i;

export const KIDEM = /(?<![a-z])(entry level|mid-senior level|associate|director|executive|giriş seviyesi|orta-kıdemli seviye|direktör|yönetici)(?![a-z])/i;

export const KOLAY_BASVURU = /^(easy apply|kolay başvuru)$/i;

/** İlan yaşı: "Reposted 3 days ago", "1 week ago", "3 gün önce" (deneysel). */
export const YAS_EN = /(\d+)\s+(minute|hour|day|week|month|year)s?\s+ago/i;
export const YAS_TR = /(\d+)\s+(dakika|saat|gün|hafta|ay|yıl)\s+önce/i;
export const YAS_GUN: Record<string, number> = {
  minute: 0, hour: 0, day: 1, week: 7, month: 30, year: 365,
  dakika: 0, saat: 0, 'gün': 1, hafta: 7, ay: 30, 'yıl': 365,
};

export const BASVURU_FAZLA = /over\s+([\d,.]+)\s+applicants|([\d.]+)['’]?(?:den|dan|ten|tan)\s+fazla\s+başvuru/i;
export const BASVURU_AZ = /be among the first\s+(\d+)\s+applicants|ilk\s+(\d+)\s+başvuran/i;
export const BASVURU_KESIN = /([\d,.]+)\s+(?:applicants?|başvuru|kişi başvurdu)/i;

/** Başvuran istatistiklerinin etiketleri. */
export const ISTATISTIK_ADLARI: { ad: string; desen: RegExp }[] = [
  { ad: 'lisans', desen: /bachelor|lisans derecesi/i },
  { ad: 'yuksek-lisans', desen: /master|yüksek lisans/i },
  { ad: 'mba', desen: /\bmba\b/i },
  { ad: 'giris-seviyesi', desen: /entry level|giriş seviyesi/i },
  { ad: 'kidemli-seviye', desen: /senior level|kıdemli seviye/i },
];
