// CV bölüm başlıkları sözlüğü (TR + EN, katlanmış). Tasarım §6.2.
import type { BolumTuru } from '../motor/tipler';

export const BOLUM_BASLIKLARI: Record<BolumTuru, string[]> = {
  ozet: ['ozet', 'profil', 'hakkimda', 'kariyer hedefi', 'summary', 'profile', 'about', 'about me', 'professional summary', 'career summary', 'objective', 'career objective'],
  deneyim: ['deneyim', 'deneyimler', 'is deneyimi', 'is deneyimleri', 'tecrube', 'tecrubeler', 'is tecrubesi', 'experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history', 'career history'],
  egitim: ['egitim', 'egitim bilgileri', 'egitim gecmisi', 'education', 'academic background'],
  beceriler: ['beceriler', 'yetenekler', 'yetkinlikler', 'teknik beceriler', 'skills', 'competencies', 'core competencies', 'technical skills', 'key skills'],
  diller: ['diller', 'yabanci diller', 'yabanci dil', 'languages', 'language skills', 'language'],
  sertifikalar: ['sertifikalar', 'kurslar', 'sertifikalar ve kurslar', 'kurs ve sertifikalar', 'certifications', 'certificates', 'courses', 'licenses & certifications', 'licenses and certifications'],
  projeler: ['projeler', 'projects'],
  basarilar: ['basarilar', 'oduller', 'achievements', 'accomplishments', 'awards'],
  gonulluluk: ['gonulluluk', 'gonullu calismalar', 'volunteering', 'volunteer experience'],
  referanslar: ['referanslar', 'references'],
  iletisim: ['iletisim', 'iletisim bilgileri', 'contact', 'contact information', 'contact info', 'contact details'],
  kisisel: ['kisisel bilgiler', 'personal information', 'personal details', 'personal info'],
  'ilgi-alanlari': ['ilgi alanlari', 'hobiler', 'interests', 'hobbies'],
};
