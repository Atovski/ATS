// "Örnekle dene" ilanları. Tamamen hayalidir: şirketler, ilanlar ve rakamlar uydurmadır.
// İlk üçü LinkedIn ilan sayfasından kopyalanmış gibi sayfa çerçevesiyle (İngilizce arayüz), dördüncüsü düz metin.

export interface OrnekIlan {
  id: string;
  ad: string;
  metin: string;
}

const musteriHizmetleriEn = `Örnek Destek Hizmetleri A.Ş.
Share
Show more options
Customer Service Specialist
Kadıköy, Istanbul, Türkiye · Reposted 3 days ago · Over 100 applicants
Promoted by hirer · Actively reviewing applicants

On-site
Full-time
Easy Apply
Save
Save Customer Service Specialist at Örnek Destek Hizmetleri A.Ş.

About the job
Örnek Destek Hizmetleri A.Ş. is looking for a Customer Service Specialist to join our growing support team in Kadıköy.

Responsibilities
• Answer customer questions via phone, e-mail and live chat
• Log and track every request in our ticketing system
• Handle complaints and escalate complex cases to the team lead
• Meet daily quality and response time targets

Requirements
• 2+ years of customer service experience
• Bachelor's degree
• Fluent English, both written and spoken
• Open to shift work
• Experience with Zendesk or another CRM is a plus
• Strong communication and problem solving skills

What we offer
• Private health insurance
• Meal card

Show more
Set alert for similar jobs
Customer Service Specialist, Istanbul, Türkiye
Set alert

Applicant education level

41%

have a Bachelor's Degree

24%

have a Master's Degree

Applicant seniority level

35%

Entry level applicants

52%

Senior level applicants

About the company
Örnek Destek Hizmetleri A.Ş.
Outsourcing and Offshoring Consulting · 201-500 employees`;

const takimLideriTr = `Örnek Çağrı Merkezi A.Ş.
Müşteri Hizmetleri Takım Lideri
Ataşehir, İstanbul, Türkiye · 1 week ago · 47 applicants
Actively reviewing applicants

Hybrid
Full-time
Easy Apply
Save

About the job
Örnek Çağrı Merkezi A.Ş. olarak büyüyen müşteri hizmetleri ekibimize Takım Lideri arıyoruz.

İş Tanımı
• 15 kişilik müşteri temsilcisi ekibini yönetmek
• Günlük performans göstergelerini (KPI) takip etmek ve raporlamak
• Ekip üyelerine koçluk yapmak

Aranan Nitelikler
• Çağrı merkezinde en az 5 yıl deneyimli
• En az 2 yıl ekip yönetimi tecrübesi olan
• Üniversitelerin lisans bölümlerinden mezun
• İyi derecede İngilizce bilen
• Erkek adaylar için askerlik hizmetini tamamlamış veya en az 2 yıl tecilli
• Vardiyalı çalışmaya uygun
• CRM programlarını kullanmış olmak tercih sebebidir

Neler Sunuyoruz
• Özel sağlık sigortası
• Servis

Show more
About the company
Örnek Çağrı Merkezi A.Ş.
8,500 followers`;

const dijitalPazarlamaEn = `Hayali Medya Ltd.
Digital Marketing Specialist
Istanbul, Türkiye · 1 day ago · Be among the first 25 applicants

Hybrid
Full-time
Easy Apply
Save

About the job
Hayali Medya Ltd. is hiring a Digital Marketing Specialist to plan and run paid campaigns for our e-commerce clients.

What you'll do
• Plan, launch and optimize Google Ads and Meta Ads campaigns
• Prepare weekly performance reports with Google Analytics
• Work with the content team on social media calendars

What you'll need
• 3+ years of experience in digital marketing
• Hands-on experience with Google Ads, Meta Ads, SEO and Google Analytics
• Bachelor's degree in Marketing or a related field
• English at B2 level or above
• Experience with e-mail marketing tools is a plus

Set alert for similar jobs
About the company
Hayali Medya Ltd.
2,100 followers`;

const satisTr = `Satış Temsilcisi

Deneme Perakende A.Ş. olarak İstanbul mağazalarımız için Satış Temsilcisi arıyoruz.

Aranan Nitelikler
- En az 1 yıl satış deneyimi
- Lise veya ön lisans mezunu
- B sınıfı ehliyet sahibi ve aktif araç kullanabilen
- İstanbul'da ikamet eden
- Hafta sonu çalışabilecek
- Güler yüzlü ve iletişimi kuvvetli

Sorumluluklar
- Mağazaya gelen müşterilere ürünler hakkında bilgi vermek
- Satış hedeflerine ulaşmak`;

export const ORNEK_ILANLAR: OrnekIlan[] = [
  { id: 'musteri-hizmetleri-en', ad: 'Müşteri Hizmetleri Uzmanı (İngilizce ilan)', metin: musteriHizmetleriEn },
  { id: 'takim-lideri-tr', ad: 'Müşteri Hizmetleri Takım Lideri (Türkçe ilan)', metin: takimLideriTr },
  { id: 'dijital-pazarlama-en', ad: 'Dijital Pazarlama Uzmanı (İngilizce ilan)', metin: dijitalPazarlamaEn },
  { id: 'satis-tr', ad: 'Satış Temsilcisi (Türkçe düz metin)', metin: satisTr },
];
