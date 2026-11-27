# ATS Röntgeni: Tasarım Dokümanı

| | |
|---|---|
| Tarih | 27 Kasım 2026 |
| Durum | Onaylandı (27 Kasım 2026) |
| Repo | `Atovski/ATS` (public), yayın GitHub Pages |
| Çalışma adı | ATS Röntgeni (Claude'un önerisi, değiştirilebilir) |

> **Not:** Bu doküman public bir repoda duruyor, bu yüzden içinde kişisel veri yok. Örneklerdeki kişiler, şirketler ve ilanlar hayali. Gerçek CV'ler, LinkedIn'den kopyalanmış gerçek ilan metinleri ve başvuru listeleri repoya hiçbir zaman girmez (bkz. §9). "Claude'un kararı" diye işaretlenen yerler konuşmada kararlaştırılmadı ve itiraz edilebilir; özet listesi §14'te.

## 1. Bu ne, neden var?

İş başvuruları sessizce kayboluyor: red maili yok, geri dönüş yok, nerede takıldığını gösteren hiçbir şey yok. Bu araç, bir başvurunun arka planda geçtiği adımları tek tek gösteren eğitici bir **"cam kutu" ATS simülatörü**. Kullanıcı CV'sini yükler, LinkedIn'deki ilanı yapıştırır ve birkaç soruyu cevaplar. Araç başvuruyu dört kapıdan geçirir. Her kapıda ne olduğunu, **neden** olduğunu ve neyi değiştirirse sonucun nasıl değişeceğini gösterir.

Satılık bir ürün değil, işverenler için bir ATS de değil. Amaç, ATS'lerin ve LinkedIn'in bir başvuruyu nasıl okuduğunu, elediğini ve sıraladığını görmek; CV'yi ve başvuru stratejisini buna göre düzeltmek.

**İlk kullanıcı:** İstanbul'da müşteri hizmetleri / müşteri deneyimi, süpervizör / takım lideri ve pazarlama ilanlarına LinkedIn "Kolay Başvuru" ile, PDF CV yükleyerek başvuran bir aday. Keşifte görülen tablo şu: başvuruların büyük çoğunluğu hiç açılmadan kayboluyor, açılanlar da görüşmeye dönmüyor. Bu yüzden aracın en derin kısmı **CV açılmadan önceki aşama** (eleme soruları ve başvuran listesi). CV'nin içeriği ikinci sızıntıyı açıklıyor.

**Başarı şöyle görünür:**
- Kullanıcı bir ilan ve CV ile aracı çalıştırınca hangi kapıda, neden takıldığını tek ekranda görür.
- Önerilen düzeltmelerin etkisini (sıra, ihtimal, eşleşen kelime sayısı) hemen görür.
- CV'nin farklı sürümlerini aynı ilana karşı yan yana karşılaştırır.
- LinkedIn başvuru listesini yapıştırıp kendi hunisini görür; birkaç hafta sonra tekrar yapıştırıp önce/sonra farkına bakar.
- Asıl ölçüt uygulamanın dışında: yeni başvurularda "görüntülendi" oranının artması.

**Dört kapı** (LinkedIn Kolay Başvuru akışına göre):

| Kapı | Ne olur | Gerçekte kim yapar |
|---|---|---|
| 1. Eleme soruları | İlandaki olmazsa olmaz şartlar soru olarak sorulur. Tutmayan başvuru sessizce "şartları karşılamıyor" grubuna düşer | LinkedIn (işverenin seçtiği sorularla) |
| 2. Başvuran listesi | Başvurular uygunluğa göre sıralanır. İK baştan bakar ve bir yerde durur. Altta kalan reddedilmez, sadece hiç açılmaz | LinkedIn sıralaması + İK |
| 3. CV açılır | CV açılır ya da şirketin ATS'sine aktarılıp okunur. Kelime araması yapılır, form alanları doldurulur | Şirketin ATS'si (Workday, Greenhouse vb.) + İK |
| 4. İlk bakış | İnsan birkaç saniye göz gezdirir | İK |

Sık duyulan "CV'lerin %75'i ATS'de elenir" iddiası bir pazarlama efsanesi; çoğu ATS kendi kendine reddetmez. Eleme genellikle eleme sorularında, sıralamada ve insanın kısa bakışında olur. Araç bu ayrımı açıkça anlatır.

## 2. Hedefler, hedef olmayanlar, anti-hedefler

**Hedefler**
1. Makinenin CV'de gerçekte ne gördüğünü göstermek: PDF'in metin katmanını üç farklı okuyucuyla (parser).
2. İlandaki şartları çıkarmak, olmazsa olmaz / artı diye ayırmak ve adayın bilgileriyle karşılaştırmak.
3. Başvuran listesindeki sırayı, ilan sayfasındaki gerçek özet istatistiklere göre ayarlanmış hayali bir havuzla ve açık bir formülle simüle etmek.
4. Kelime eşleşmesini (birebir, eş anlamlı, eksik, yanlış eşleşme) ve ATS'nin dolduracağı form alanlarını göstermek.
5. İnsan gözünün ilk bakışta yakaladığı sorunları işaretlemek.
6. Her sonucun yanında nedenini ve düzeltme önerisini göstermek; "şunu değiştirirsem ne olur?" sorusunu cevaplamak.
7. CV sürümlerini karşılaştırmak; LinkedIn başvuru listesinden huni analizi çıkarmak.
8. Türkçe arayüz; Türkçe ve İngilizce CV ve ilanlarla çalışmak.
9. Aynı girdilerle her zaman aynı sonucu vermek.

**Hedef olmayanlar**
- İşveren tarafı ATS (ilan yönetimi, aday veritabanı, ekip iş akışı).
- CV oluşturucu ya da düzenleyici. Araç neyin değişmesi gerektiğini söyler, CV'yi yeniden yazmaz.
- Yapay zekâya (LLM) değerlendirtmek. Hiçbir API çağrısı yok.
- LinkedIn'den ya da başka bir siteden otomatik veri çekmek; tarayıcı eklentisi.
- Belirli bir şirketin gerçek kararını tahmin etmek ("X şirketi seni şu yüzden reddetti").
- Kariyer.net ve şirket sitelerinin (Workday vb.) akışlarını ayrı ayrı simüle etmek. Bunlar "Perde arkası" metinlerinde anlatılır.
- Kullanıcı hesabı, sunucu, senkronizasyon.
- Taranmış (resim) PDF'ler için OCR. Araç bu durumu tespit edip uyarır, o kadar.

**Anti-hedefler** (teknik olarak çalışsa bile başarısızlık sayılır)
- Nedeni olmayan sihirli bir puan ("100 üzerinden 72").
- Sahte kesinlik: simülasyon rakamını gerçekmiş gibi sunmak. Her rakamın yanında "gerçek / simülasyon / varsayım" etiketi olur.
- Eleme sorularında yalan söylemeye ya da beyaz yazıyla gizli kelime doldurmaya teşvik etmek. Düzeltme önerileri sadece doğru olan ama CV'de görünmeyen bilgiyi kapsar. Gizli yazı numarasının neden ters teptiği de anlatılır: makine o metni görür, İK da ATS'deki metin görünümünde görür.
- CV'nin cihazdan çıkması (ağ isteği, analitik, üçüncü parti betik).
- Umutsuzluk makinesi olmak. Her "elendin" sonucunun yanında değiştirilebilir olanlar ve etkileri görünür. Değiştirilemeyen bir şart (ör. "en az 5 yıl") dürüstçe söylenir: "Bu ilan şu an sana uygun değil; enerjini şartları tuttuğun ilanlara harca."

## 3. Kısıtlar

- **Tamamen tarayıcıda.** Sunucu yok. CV, ilan metni ve başvuru listesi cihazdan çıkmaz. Analitik, dış font ve CDN yok; pdf.js'in çalışanı (worker) dahil her şey paketin içinde.
- **Public repo.** Gerçek CV'ler, gerçek ilan metinleri ve gerçek başvuru listeleri repoya girmez. Yerel testler için `.gitignore`'daki `kisisel/` klasörü kullanılır. Her commit'ten önce `git status` kontrol edilir.
- **LinkedIn kuralları.** Veri çekme yok; kullanıcı metni kendisi kopyalayıp yapıştırır. Arayüz LinkedIn'in görünümünü ya da markasını taklit etmez.
- **Yayın:** GitHub Pages (statik), adres `https://atovski.github.io/ATS/` (Vite `base: '/ATS/'`).
- **Teknoloji:** Vite + React + TypeScript + Zustand + Vitest (kullanıcının başka projesinde kullandığı yığın). Makinede Node var, Python yok.
- **Dil:** Arayüz Türkçe. CV ve ilanlar Türkçe ya da İngilizce olabilir.
- **Belirlenimci:** Bütün rastgelelik tohumludur (seeded); tohum girdilerden türetilir (bkz. §6.6).
- **Kayıt:** Sadece tarayıcıda (IndexedDB). "Tüm verilerimi sil" düğmesi var.
- **Cihaz:** Masaüstü öncelikli. Telefonda okunabilir; yan yana görünümler alt alta dizilir. Güncel Chrome, Edge, Firefox ve Safari.

## 4. Yaklaşımlar

| | Yaklaşım | Artısı | Eksisi |
|---|---|---|---|
| **A (seçilen)** | Tarayıcıda çalışan web uygulaması. PDF pdf.js ile okunur, kurallar ve formül elle yazılır | CV cihazdan çıkmaz; "makinenin gözü" gerçek bir metin çıkarıcının gördüğünü gösterir; her kural görünür; ücretsiz yayın; telefondan açılır | Hazır dil işleme kütüphaneleri yok, Türkçe/İngilizce kurallar elle yazılır (şeffaflık için bu bir artı) |
| B | Python sunucusu + açık kaynak okuyucular (Apache Tika gibi) | Bazı şirketlerin kullandığı okuyucuların aynısı | Python kurulu değil; CV'ler sunucuya yüklenir; ücretsiz barındırması zor |
| C | Yapay zekâya değerlendirtmek (Claude API) | En hızlı yol | Kara kutuyu başka bir kara kutuyla açıklar; CV dışarı gider; her kullanım para tutar; aynı CV farklı sonuç alabilir |

Baştan elenenler: hazır bir açık kaynak ATS kurmak (OpenCATS gibi; işveren için yapılmış, okumayı ve sıralamayı açıklamıyor) ve LinkedIn'den veri çeken bir eklenti (kurallara aykırı, kırılgan).

Kullanıcı nasıl yapılacağını Claude'a bıraktı. Claude A'yı önerdi, kullanıcı onayladı ("Senin yolunu yapalım").

## 5. Genel akış ve ekranlar

1. **Girdiler** ekranı: CV yükle (PDF ya da DOCX), ilanı yapıştır, aday bilgileri formunu kontrol et. Form, CV'den çıkan bilgilerle dolu gelir.
2. Araç her şeyi otomatik çalıştırır: CV okuma → ilan analizi → Kapı 1 → 2 → 3 → 4 → rapor.
3. Kullanıcı rapordan istediği adıma iner. Bir şeyi değiştirdiğinde (form, ağırlık, şart sınıfı, düzeltme kutusu) sonuçlar anında yeniden hesaplanır.
4. Kapı 1'de elenen kullanıcı için sonraki kapılar yine hesaplanır ve "1. kapıyı geçseydin" diye etiketlenir. Böylece tek bir şart diğer sorunları gizlemez (Claude'un kararı).

| Ekran | İçerik | Aşama |
|---|---|---|
| Girdiler | CV, ilan, aday bilgileri formu, "Örnekle dene" düğmesi | 1 |
| Makinenin gözü | PDF görüntüsü + makinenin okuduğu metin, okuma sırası, uyarılar | 1 |
| Aday kaydı | ATS'nin veritabanına yazacağı alanlar ve her birinin kaynağı | 1 |
| İlan analizi | Şartlar, kelimeler, sayfa istatistikleri (düzenlenebilir) | 1 |
| Kapı 1–4 | Her kapı ayrı bölüm | 1–2 |
| Rapor | Özet, nedenler, düzeltmeler | 1–2 |
| Sürümler | CV sürümleri yan yana | 3 |
| Başvuru hunisi | LinkedIn başvuru listesi analizi | 3 |
| ATS 101 | Anlatım sayfası | 1 |

Gezinti yapısı ve görsel tasarım geliştiricinin kararı.

Rapor ekranının kaba görünümü (hayali örnek, rakamlar temsilî):

```
İlan: Müşteri Deneyimi Müdür Yardımcısı · Örnek Çağrı Merkezi A.Ş.

Kapı 1  Eleme soruları    ✖ Elendin
        ✖ Sektör deneyimi   istenen en az 5 yıl · sende ~3,5 yıl (sayılan işler: 2)
        ✖ Ekip yönetimi     istenen en az 2 yıl · sende 0
        ⚠ İngilizce         istenen "ileri" · CV'de "Professional Proficiency" (B2 sayıldı)
Kapı 2  Başvuran listesi  1. kapıyı geçseydin: 200 kişide genelde 60.–85. sıra  [simülasyon]
        Seni en çok aşağı çeken: unvan benzerliği
Kapı 3  CV açılınca       ilandaki 14 kelimenin 4'ü birebir, 3'ü eş anlamlısıyla var
Kapı 4  İlk bakış         ⚠ Son iş 9 ay önce bitmiş · ⚠ Özet başka bir alana geçmek istediğini söylüyor

Değiştirebileceklerin    başlığa işlevini ekle · eksik kelimeleri ekle (yaptıysan) · boşluğu açıkla
Değiştiremeyeceklerin    5 yıl şartı → bu ilan şimdilik sana uygun değil
```

## 6. Modüller

### 6.1 CV okuma: "Makinenin gözü"

**Girdi biçimleri**
- **PDF:** `pdfjs-dist` ile her sayfanın metin öğeleri alınır: metin, konum, yazı boyutu, font, satır sonu bilgisi.
- **DOCX:** İki okuma (Claude'un kararı). "Basit" okuma `mammoth` ile sadece ana metni alır. "Tam" okuma `JSZip` ile belgenin XML'ine bakıp üst/alt bilgi, metin kutusu ve tablo içeriğini de toplar. İkisinin farkı "bazı ATS'lerde kaybolur" diye işaretlenir.
- **Metin katmanı yoksa** (taranmış PDF): kritik uyarı ("ATS seni boş görür"). OCR yok.

**Üç okuyucu** (PDF için; aynı metin öğelerinden üç farklı okuma, kullanıcı aralarında geçiş yapar)

| Okuyucu | Nasıl okur | Gerçek dünyadaki karşılığı |
|---|---|---|
| Basit okuyucu (dosya sırası) | Öğeleri dosyada yazıldıkları sırayla birleştirir, konuma bakmaz | Konuma göre sıralamayan çıkarıcılar (ör. Apache Tika / PDFBox'ın varsayılan ayarı) |
| Satır okuyucu (konum sırası) | Öğeleri yukarıdan aşağıya, soldan sağa dizer; aynı yükseklikteki öğeleri tek satır yapar. İki sütunlu CV'de sütunları satır satır karıştırır | Konuma göre sıralayan çıkarıcılar (ör. PDFBox'ta konuma göre sıralama açıkken, `pdftotext -layout`) |
| Akıllı okuyucu (sütun ve blok farkında) | Sütun boşluklarını bulur, her sütunu ayrı okur, satırları bloklara toplar | Modern ticari okuyucular |

Keşifte Canva'dan çıkmış gerçek bir CV'de basit okuyucunun ilk sayfayı **aşağıdan yukarıya** okuduğu görüldü: önce bölüm başlıkları art arda, sonra beceriler, işler eskiden yeniye, en son isim. Tarihler unvanlara yapışıktı ("Mar 2019 - Jun 2021Support Specialist" gibi), isim olarak da "SKILLS" çıkıyordu. Araç bu tür durumları kendisi bulup göstermeli.

**Görünüm**
- Solda PDF sayfası (pdf.js ile çizilir), sağda seçili okuyucunun metni.
- **Okuma sırası katmanı:** PDF görüntüsünün üstüne her satırın okunma sırası numara olarak yazılır. Numaralar aşağıdan yukarı gidiyorsa sorun gözle görülür.
- Metinde bir satıra tıklayınca PDF'te yeri vurgulanır (ve tersi).

**Metin katmanı uyarıları** (her biri: ne oldu, neden önemli, ne yapmalı)
- Metin katmanı yok.
- Okuma sırası görünüşten farklı: art arda gelen satırlarda okumanın ne sıklıkla yukarı zıpladığı ölçülür (eşik geliştiricinin kararı).
- Yapışık kelimeler: rakamla harfin boşluksuz birleşmesi ("2021Support"); etiketin değere yapışması (büyük harf dizisinden sonra büyük harfle başlayan kelime, ör. "DENİZ ÖRNEKBirth").
- Etiketle değerin kopması ("LinkedIn:" etiketiyle adresin metnin farklı yerlerinde çıkması).
- Basit okuyucunun e-postayı ya da telefonu bulamaması.
- Bozuk karakterler: özel kullanım alanı karakterleri, karşılığı olmayan glifler, "ﬁ/ﬂ" bitişik harfleri (basit okuyucuda "ofﬁce" ≠ "office").
- İki sütun tespiti (bilgi).
- Her sayfada tekrar eden üst/alt bilgi (bilgi).
- 2 sayfadan uzun (bilgi, Kapı 4'le ortak).

### 6.2 Aday kaydı

Okunan metin bölümlere ayrılır ve ATS'nin veritabanına yazacağı **aday kaydı** oluşur. Her okuyucu için ayrı kayıt çıkar, böylece "basit okuyucu seni şöyle kaydeder, akıllı okuyucu böyle" yan yana görülür. Aday bilgileri formu akıllı okuyucunun kaydıyla doldurulur.

**Bölüm başlıkları sözlüğü (TR + EN):** Özet / Profil / Hakkımda / Summary / Profile / About; Deneyim / İş Deneyimi / Experience / Work Experience / Professional Experience / Employment; Eğitim / Education; Beceriler / Yetenekler / Yetkinlikler / Skills / Competencies; Diller / Languages; Sertifikalar / Kurslar / Certifications / Courses; Projeler / Projects; Başarılar / Achievements; Gönüllülük / Volunteering; Referanslar / References; İletişim / Contact; Kişisel Bilgiler / Personal Information; İlgi Alanları / Interests.

Başlık tespiti: katlanmış satırın (bkz. §7) sözlükte olması, kısa olması (en fazla 4 kelime) ve varsa büyük harf ya da büyük punto. Bir başlıktan sonra gelen satırlar o bölüme aittir. Bu yüzden başlıkların art arda okunduğu bir CV'de bölümler boş kalır ve içerik son başlığa yığılır. Bu da araçta görünen bir bulgudur.

**Alanlar:** ad soyad, e-posta, telefon, şehir, LinkedIn adresi, özet, işler (unvan, şirket, başlangıç, bitiş, halen mi, maddeler), eğitim (okul, derece, bölüm, tarihler), beceriler, diller ve seviyeleri, sertifikalar, ehliyet, askerlik durumu.

**Kaynak gösterme:** Her alanın yanında hangi okuyucunun, hangi satırlardan, hangi kuralla bulduğu yazar. Örnek: "İsim: SKILLS · kural: ilk boş olmayan satır (basit okuyucu)". Akıllı okuyucunun isim kuralı: sayfanın üst kısmındaki en büyük puntolu, başlık olmayan satır.

**Tarihler:** "Aug 2020 - Dec 2021", "08/2020 – 12/2021", "2020 - 2021", "Ağustos 2020 - Aralık 2021", "Ağu 2020". Devam ifadeleri: Present, Current, Now, Halen, Hâlâ, Devam ediyor, Günümüz, Şu an. Türkçe ay adları ve kısaltmaları (Oca, Şub, Mar, Nis, May, Haz, Tem, Ağu, Eyl, Eki, Kas, Ara), İngilizce ay adları ve kısaltmaları. Tire çeşitleri (-, –, —) ile "to" ve "ile" bağlaçları desteklenir.

**Deneyim hesapları**
- **Toplam deneyim:** İş aralıkları birleştirilir; çakışan aylar iki kez sayılmaz.
- **Boşluklar:** 3 aydan uzun boşluklar listelenir, 6 aydan uzunlar uyarı olur. Son işten bugüne geçen süre de boşluk sayılır.
- **Alan deneyimi:** Bir deneyim şartı (ör. "müşteri hizmetleri") için, unvanında ya da maddelerinde o alanın kelimeleri (eş anlamlılar dahil) geçen işlerin süresi toplanır. Şart alan belirtmiyorsa ("relevant experience", "sektör deneyimi") ilanın rol ailesinin kelimeleri kullanılır. Hangi işlerin sayıldığı gösterilir; kullanıcı formda bir işi dahil edip çıkarabilir.
- **Yöneticilik deneyimi:** Unvanında lider / süpervizör / yönetici / müdür / sorumlu / team lead / manager / supervisor geçen işler ya da maddelerinde "X kişilik ekip", "managed a team of X" gibi kalıplar geçen işler.

### 6.3 Aday bilgileri formu

LinkedIn eleme sorularını CV'den ayrı sorduğu için Kapı 1 bu formdaki cevapları kullanır. Form CV'den doldurulur, kullanıcı düzeltir. Her alanın yanında CV'den okunan değer de görünür ("CV'den: ~3,5 yıl"). İkisi farklıysa işaretlenir, çünkü formda "evet" deyip CV'de göstermemek Kapı 3'te sorun çıkarır.

- Toplam deneyim (yıl); alan deneyimi (ilandaki her deneyim şartı için ayrı, sayılan işlerin listesiyle); yöneticilik deneyimi (yıl; isteğe bağlı ekip büyüklüğü).
- En yüksek eğitim: Lise / Ön lisans / Lisans / Yüksek lisans / Doktora; "devam ediyor"; bölüm (isteğe bağlı).
- Şehir; taşınmaya açık mı.
- Diller: dil + seviye (A1–C2 ya da Anadil). CV'deki ifadeler aşağıdaki gibi eşlenir ve eşleme ekranda varsayım olarak gösterilir (Claude'un kararı):
  - LinkedIn ölçeği: Elementary ≈ A2, Limited Working ≈ B1, Professional Working ≈ B2, Full Professional ≈ C1, Native / Bilingual ≈ C2
  - Türkçe ifadeler: başlangıç ≈ A2, orta ≈ B1, iyi ≈ B2, ileri / akıcı ≈ C1, anadil ≈ C2
  - Belirsiz ifadeler (ör. sadece "Professional Proficiency": Professional Working mi, Full Professional mı belli değil) düşük olan seviyeye eşlenir ve belirsizlik gösterilir: "Makine seni B2 sayar; C1 isen CV'ne seviyeyi açıkça yaz."
- Askerlik durumu: Tamamlandı / Muaf / Tecilli (tarih) / Yapılmadı / Benim için geçerli değil. Cinsiyet varsayılmaz. Alan sadece ilan askerlikten bahsediyorsa öne çıkar.
- Ehliyet: sınıf (ör. B), aktif kullanıyor mu.
- LinkedIn profil başlığı (Kapı 2'deki kart ve unvan benzerliği için).
- Vardiyalı / hafta sonu çalışabilir mi (ilan istiyorsa sorulur).
- Başvuru zamanı: ilan yayınlanalı kaç gün olmuştu (Kapı 2). Varsayılan değer ilan metnindeki yaştan gelir ("Reposted 2 days ago").

Bilgiler kişi düzeyindedir: bir kez girilir, bütün CV sürümleri ve ilanlar için kullanılır, yerelde saklanır.

### 6.4 İlan analizi

**Girdi:** LinkedIn ilan sayfasından kopyalanan metnin tamamı; sayfanın üst kısmı, açıklama ve varsa başvuran istatistikleri dahil. Araç sayfa çerçevesini (menüler, Premium reklamı, benzer ilanlar) ayıklar. İngilizce arayüzde görülen biçim (hayali örnek):

```
Örnek Destek Hizmetleri A.Ş.

Customer Support Team Lead

Kadıköy, Istanbul, Türkiye · Reposted 3 days ago · Over 100 applicants

Promoted by hirer · Actively reviewing applicants

On-site
Full-time
...
Applicant education level

41%

have a Bachelor's Degree

Applicant seniority level

35%

Entry level applicants
```

Türkçe arayüz kalıpları ("100'den fazla başvuru", "3 gün önce yeniden yayınlandı" vb.) da desteklenir, ama gerçek bir Türkçe sayfa yapıştırmasıyla doğrulanana kadar "deneysel" sayılır. LinkedIn dışından gelen düz metin ilanlar da kabul edilir; sayfa istatistikleri yoksa varsayılanlar kullanılır.

**Çıkarılan bilgiler**
- **Üst bilgi:** unvan, şirket, konum, çalışma modeli (On-site / Hybrid / Remote; Ofiste / Hibrit / Uzaktan), çalışma tipi, kıdem seviyesi, ilan yaşı ("Posted / Reposted N days / weeks ago"), başvuru sayısı ("Over 100 applicants" → 100'den fazla, "47 applicants" → 47, "Be among the first 25 applicants" → 25'ten az), Kolay Başvuru olup olmadığı.
- **Başvuran istatistikleri:** lisans / yüksek lisans oranı, giriş / kıdemli seviye oranı ve sayfadaki diğer yüzdeler. Bunlar Kapı 2'deki havuzu ayarlar.
- **Şartlar:** Metin cümlelere ve maddelere bölünür. Bölüm başlıkları hangi cümlenin şart olduğunu anlamaya yardım eder: Requirements / Qualifications / What you'll need / Aranan Nitelikler / Genel Nitelikler (şart); Responsibilities / Sorumluluklar / İş Tanımı (sorumluluk); What we offer / Yan Haklar (yan hak). Şart türleri:

| Tür | Örnek kalıplar |
|---|---|
| Deneyim yılı (alanıyla) | "min. 5 years of experience in customer service", "en az 3 yıl çağrı merkezi deneyimi", "3-5 yıl" |
| Yöneticilik yılı | "2 years of team management", "people management", "ekip yönetimi tecrübesi" |
| Eğitim | "Bachelor's degree", "üniversitelerin ... bölümlerinden mezun", "lisans mezunu", "en az lise" |
| Dil ve seviye | "Fluent English", "B2 level", "iyi derecede İngilizce", "ileri seviye" |
| Askerlik | "askerlik hizmetini tamamlamış", "military service completed or exempt" |
| Ehliyet | "B sınıfı ehliyet", "aktif araç kullanabilen", "valid driver's license" |
| Konum / ulaşım | "İstanbul'da ikamet eden", "must be based in", "relocation" |
| Çalışma düzeni | "vardiyalı çalışmaya uygun", "willing to work weekends" |
| Araç ve beceri | CRM, Zendesk, Salesforce, SAP, Excel, Google Analytics, Meta Ads, SEO... (rol ailesi sözlüklerinden) |
| Kişisel beceri | iletişim, problem çözme, communication, problem solving (düşük ağırlık, eleme sebebi değil) |

  Aralıklarda ("3-5 yıl") alt sınır şart sayılır; üst sınırı aşmak eleme sebebi değildir (Claude'un kararı). Eğitimde kabul edilen en düşük derece alınır ("lisans veya ön lisans" → ön lisans). Askerlikte ilan tecili kabul ediyorsa ("veya tecilli") Tecilli de geçer.
- **Olmazsa olmaz / artı ayrımı**
  - Olmazsa olmaz işaretleri: required, must, minimum, min., at least, essential, mandatory, en az, şart, zorunlu, olmazsa olmaz.
  - Artı işaretleri: preferred, a plus, nice to have, bonus, ideally, desirable, advantage, tercihen, tercih sebebi, tercih edilir, avantaj, artı.
  - İşaret yoksa (Claude'un kararı): şart bölümündeki deneyim, eğitim, dil seviyesi, askerlik, ehliyet ve konum şartları olmazsa olmaz; araç ve beceriler artı sayılır.
- **Rol ailesi:** müşteri hizmetleri / deneyimi, süpervizör / takım lideri, dijital pazarlama, satış, operasyon, teknik destek, diğer. Unvandan ve metinden bulunur. Hangi beceri sözlüğünün ve havuz varsayılanlarının kullanılacağını belirler.
- **Anahtar kelimeler:** Şart ve sorumluluk cümlelerinden, rol ailesi sözlüğü ve ilan unvanıyla çıkarılır. Şart cümlelerindeki kelimeler 2 kat ağırlık alır. Sözlükte olmayan ama büyük harfle yazılmış terimler (ör. "Freshdesk", "KPI") "sözlük dışı" etiketiyle aday kelime olarak önerilir.

**Şeffaflık ve düzeltme:** Her şartın yanında kaynak cümlesi (vurgulu) ve çalışan kural görünür. Kullanıcı türü, değeri ve olmazsa olmaz / artı sınıfını değiştirebilir, şart silip ekleyebilir; çünkü gerçekte hangi sorunun olmazsa olmaz olduğuna İK karar verir. Değiştirilen şartlar "senin düzeltmen" diye işaretlenir. Kelime listesi de düzenlenebilir.

### 6.5 Kapı 1: Eleme soruları

Olmazsa olmaz şartlar, LinkedIn'in sorduğu türden sorulara çevrilir. Cevaplar aday bilgileri formundan gelir.

| Şart | Soru | Geçme koşulu |
|---|---|---|
| Deneyim | "Kaç yıl [müşteri hizmetleri] deneyiminiz var?" | cevap ≥ istenen |
| Yöneticilik | "Kaç yıl ekip yönetimi deneyiminiz var?" | cevap ≥ istenen |
| Eğitim | "Lisans derecesine sahip misiniz?" | derece ≥ istenen |
| Dil | "İngilizce seviyeniz nedir?" | seviye ≥ istenen |
| Askerlik | "Askerlik hizmetinizi tamamladınız mı ya da muaf mısınız?" | Tamamlandı / Muaf / Geçerli değil (ilan kabul ediyorsa Tecilli) |
| Ehliyet | "Geçerli bir B sınıfı ehliyetiniz var mı?" | evet |
| Konum | "[İstanbul] konumuna gidip gelebilir misiniz?" | aynı şehir ya da taşınmaya açık |
| Çalışma düzeni | "Vardiyalı çalışabilir misiniz?" | evet |

Her soru için sonuç: **geçti / takıldı / bilgi eksik**. Biri takılırsa başvuru "şartları karşılamıyor" grubuna düşer. Araç bunu şöyle anlatır: "LinkedIn, işverenin olmazsa olmaz dediği bir soruya uymayan başvuruyu ayrı bir gruba alır. İK bu grubu çoğu zaman açmaz. Şirket otomatik red ayarladıysa birkaç gün içinde red mesajı gelir; ayarlamadıysa hiçbir şey gelmez."

**İki görünüm:** "Form cevaplarına göre" (LinkedIn) ve "CV'den okunana göre" (şirketin ATS'si aynı kuralı CV'den okuduğu alanlara uygularsa). Örnek: formda lisans "evet" ama CV'de derece yazmıyorsa: "LinkedIn'de geçersin; ama şirketin ATS'si ya da CV'ye bakan İK bunu doğrulayamaz."

**Dürüstlük kuralı:** Araç hiçbir zaman "yanlış cevap ver" demez. Şartı gerçekten tutmuyorsan: "Bu ilan şu an sana uygun değil." Şartı tutuyor ama CV'de göstermiyorsan: "CV'ne ekle." Yakın kalanlar ayrıca gösterilir ("5 yıl isteniyor, sende 4,5").

### 6.6 Kapı 2: Başvuran listesi

**Gerçek başvuranlar kullanılmaz.** Bir ilana kimlerin başvurduğunu sadece işveren görür; bu listeye ulaşmanın tek yolu izinsiz erişimdir. Bunun yerine ilan sayfasındaki gerçek özet istatistiklere göre ayarlanmış **hayali bir havuz** kurulur. Kişiler hayali, kalabalığın büyüklüğü ve yapısı gerçeğe yakın.

**Havuz**
- **Büyüklük:** ilandaki başvuru sayısı. "100'den fazla" için varsayılan 200, kaydırıcıyla 100–1000. Başvuru sayısı hiç yoksa 150. (Varsayım, Claude'un kararı.)
- **Bileşim:** Başvuran istatistikleri varsa onlara göre (ör. %41 lisans, %35 giriş seviyesi); yoksa rol ailesi varsayılanları (veri dosyasında, açıklamalı).
- **İlgisiz başvuranlar:** Kolay Başvuru'da ilanla ilgisi zayıf çok başvuru olur. Oranı ayrı bir parametre (varsayılan %30, rol ailesine göre değişebilir; varsayım).
- **Hayali aday nasıl üretilir:** Tam bir CV olarak değil, özellikler olarak: kıdem bandı (giriş / orta / kıdemli / ilgisiz), deneyim yılı, alan ve yöneticilik deneyimi, eğitim, şehir, dil seviyesi, çalışıyor mu / boşluk süresi, başvuru günü. Değerler birbiriyle tutarlıdır (giriş seviyesindeki birinin 8 yıl deneyimi olmaz).
  - Deneyim uyumu, konum, dil ve güncellik bileşenleri bu özelliklerden, kullanıcıya uygulanan **aynı formüllerle** hesaplanır.
  - Unvan benzerliği ve beceri eşleşmesi metne bağlı olduğu için kıdem bandına göre dağılımlardan çekilir. Başlangıç dağılımları (Kapı 2 prototipinden): orta/kıdemli unvan ~N(0,65; 0,2), beceri ~N(0,55; 0,18); giriş unvan ~N(0,35; 0,2), beceri ~N(0,40; 0,18); ilgisiz unvan ~N(0,15; 0,1), beceri ~N(0,15; 0,1). Hepsi 0–1 arasına kırpılır.
- Hayali adaylar da Kapı 1'den geçer; olmazsa olmazları tutmayanlar listeden düşer. Örneğin ilanda lisans şartı varsa ve başvuranların %41'i lisanslıysa, havuzun yarıdan fazlası Kapı 1'de elenir.
- **Tohum:** Havuzun tohumu ilan metninden ve havuz parametrelerinden türetilir. Kullanıcının CV'si ve düzeltmeleri tohumu **değiştirmez**. Böylece her düzeltme aynı havuza karşı denenir; fark rastlantıdan değil, düzeltmeden gelir.

**Puan formülü** (açık, her zaman ekranda; altı bileşen, her biri 0–1)

| Bileşen | Varsayılan ağırlık | Kullanıcı için nasıl hesaplanır |
|---|---|---|
| Unvan benzerliği | 25 | İlan unvanı ile son unvanlar ve LinkedIn başlığı arasındaki en yüksek benzerlik: rol ailesi uyumu, temel kelime örtüşmesi (eş anlamlılar dahil) ve kıdem uyumu. Hangi unvanın kullanıldığı ve parçaların payı gösterilir |
| Beceri eşleşmesi | 30 | İlan kelimelerinin ağırlıklı olarak ne kadarının CV + başlık metninde bulunduğu. Akıllı eşleştirici kullanılır, çünkü LinkedIn basit kelime aramasından daha gelişmiş bir eşleştirme kullanır |
| Deneyim uyumu | 20 | Alan deneyimi / istenen yıl (en fazla 1). Yöneticilik şartı varsa ikisinin ortalaması. Şart yoksa kıdem uyumu |
| Konum | 10 | Aynı şehir 1; taşınmaya açık 0,6; başka şehir 0,3; yurt dışı 0,1. Uzaktan çalışma ilanında yurt içindeki herkes 1 |
| Dil | 10 | İstenen seviye ve üstü 1; bir seviye altı 0,6; iki seviye altı 0,3; daha aşağısı 0. Şart yoksa 1 |
| Güncellik | 5 | Çalışıyor 1; boşluk ≤3 ay 0,9; 3–6 ay 0,7; 6–12 ay 0,5; 12 aydan uzun 0,3. Boşluk CV'de açıklanmışsa +0,2 (en fazla 1) |

Puan = Σ(ağırlık × bileşen) / Σ(ağırlık) × 100.

Ağırlıklar Claude'un başlangıç kararıdır. Gerçekte her şirket ve LinkedIn'in kendi modeli farklı tartar; bu yüzden ağırlıklar kaydırıcıyla değişir (0–40). Hazır ayarlar da var (Claude'un kararı):

| Hazır ayar | Unvan | Beceri | Deneyim | Konum | Dil | Güncellik |
|---|---|---|---|---|---|---|
| Varsayılan | 25 | 30 | 20 | 10 | 10 | 5 |
| Deneyim odaklı | 25 | 20 | 35 | 10 | 5 | 5 |
| Beceri odaklı | 20 | 40 | 15 | 10 | 10 | 5 |
| Yerel aday arayan | 20 | 25 | 15 | 25 | 10 | 5 |

Aynı CV'nin, şirketin neye önem verdiğine göre bambaşka sıralara düşebildiği böyle görülür. Prototipte kaba değerlerle bu net görüldü: üç düzeltmeyle varsayılan ağırlıklarda ~9. sıradaki aday, bütün ağırlıklar eşitlenince ~35. sıraya düşüyordu.

**İK nerede durur?**
- İK listeye baştan bakar ve **K** kişiden sonra durur. Varsayılan K = 25, kaydırıcıyla 10–100 (varsayım).
- **Başvuru zamanı:** İlan yaşlandıkça İK'nın kalan ilgisi azalır. Etkin derinlik = K × zaman katsayısı. Katsayı ilk 3 gün 1,0; 1 hafta 0,7; 2 hafta 0,4; 30 gün ve sonrası 0,2 (aralarda doğrusal). Bu tablo bir varsayımdır ve ekranda öyle anlatılır.
- Çizginin altında kalan **reddedilmez, hiç açılmaz.** LinkedIn'de "görüntülenmedi" diye görülen durum budur.

**Tek sayı değil, aralık.** Havuz farklı tohumlarla 200 kez üretilir. Kullanıcının sırası, Kapı 1'i geçen hayali adaylar arasında hesaplanır. Gösterilenler: medyan sıra, %10–%90 aralığı ("genelde 60. ile 85. arası") ve İK'nın bakacağı kısma (etkin derinlik) girme ihtimali.

**Neden bu sıradasın?**
- **Seni en çok aşağı çeken:** İlk K'nın ortalamasıyla senin değerin arasındaki ağırlıklı farkı en büyük olan bileşen.
- **Formül senin sayılarınla:** "Puan = (25×0,40 + 30×0,55 + 20×1 + 10×1 + 10×0,8 + 5×0,3) / 100 × 100 = 66".
- **Dağılım grafiği:** Havuzdaki puanlar nokta olarak, İK'nın durduğu çizgi ve senin yerin (prototipteki gibi).

**Düzeltmeler ("şunu yaparsam ne olur?")**
- Düzeltmeler gerçek girdi değişiklikleridir, uydurma sayılar değil. "LinkedIn başlığına işlevini ekle" başlık metnini değiştirip unvan benzerliğini yeniden hesaplar; "eksik kelimeyi ekle" kelimeyi CV metnine ekleyip beceri eşleşmesini yeniden hesaplar. Sonra bütün akış yeniden çalışır.
- Havuz puanları düzeltmelerden etkilenmez (tohum sabit, ağırlıklar aynı). Bu yüzden düzeltme denemek ucuzdur: sadece kullanıcının puanı yeniden hesaplanır.
- Düzeltme kataloğu ve etkilediği yerler:

| Düzeltme | Etkilediği yer |
|---|---|
| Unvana / LinkedIn başlığına işlevini eklemek | Kapı 2 unvan; Kapı 4 son unvan |
| Yaptığın ama yazmadığın kelimeleri eklemek | Kapı 2 beceri; Kapı 3 |
| Boşluğu CV'de açıklamak | Kapı 2 güncellik; Kapı 4 |
| İlk 3 gün içinde başvurmak | Kapı 2 etkin derinlik |
| Eksik bilgiyi CV'ye yazmak (derece, askerlik, dil seviyesi) | Kapı 1 "CV'den okunana göre"; Kapı 3 tutarlılık |
| CV'yi ilanın dilinde hazırlamak | Kapı 3 birebir eşleşme; Kapı 4 |
| Özeti ilana göre yazmak | Kapı 4 |

- Her düzeltmenin yanında bileşendeki değişim (unvan 0,40 → 0,75) ve sıradaki / ihtimaldeki değişim görünür. Düzeltmeler tek tek ya da birlikte işaretlenebilir.
- **Çizgiyi geçmenin en kısa yolu:** Medyan sırayı etkin derinliğin içine sokan en küçük düzeltme kümesi bulunur (tüm alt kümeler denenir; düzeltme sayısı az olduğu için hızlıdır). Bu, prototipten çıkan bir ders: tek bir düzeltme çoğu zaman yetmiyor (prototipte tek başına unvan ~41., tek başına kelimeler ~47. sıra), ikisi birlikte yetiyor (~12.). Hiçbir küme yetmiyorsa bu da açıkça söylenir.
- Her düzeltmenin altında hatırlatma: "Sadece doğruysa ekle."

**Kart görünümü:** İK'nın listede gördüğü bilgileri gösteren sade bir kart: ad yerine "Sen", başlık, son unvan ve şirket, şehir, eleme sorularının özeti ("olmazsa olmaz 3/3"), başvuru zamanı ("2 hafta önce başvurdu"). Üstte en iyi birkaç hayali kart, ardından İK'nın durduğu çizgi ve senin kartının yeri. Kart LinkedIn'in görünümünü kopyalamaz. Hayali kartlarda gerçek şirket adı kullanılmaz ("Örnek Çağrı Merkezi A.Ş." gibi).

### 6.7 Kapı 3: CV açılır

Kart ilgi çekerse İK CV'yi açar. Bazı şirketler LinkedIn başvurularını kendi ATS'lerine aktarır, CV orada okunur. İlan Kolay Başvuru değilse (şirket sitesine yönlendiriyorsa) bu okuma kesin olur; "Perde arkası" bunu anlatır.

**Kelime raporu:** İlan kelimeleri (düzenlenebilir) CV metninde aranır. Seçili okuyucunun metni kullanılır; basit okuyucudaki yapışık kelimeler burada eşleşmeyi bozar ve bu görünür. Dört grup:
- **Birebir bulundu.**
- **Eş anlamlısıyla bulundu:** eş anlamlı, Türkçe ↔ İngilizce karşılık ya da Türkçe ek ("müşteri hizmetlerinde" ~ "müşteri hizmetleri"). Not: "Eski tip ATS'ler bunları bulamaz."
- **Yok:** "Yaptıysan, CV'ne bu kelimeyle yaz."
- **Yanlış eşleşme:** Basit metin araması bulur ama aslında yoktur ("Excel" kelimesinin "Excellence" içinde bulunması).

Her kelimenin CV'de nerede bulunduğu vurgulanır. **Türkçe ilan + İngilizce CV** (ya da tersi) durumu ayrıca gösterilir: birebir eşleştirmede kaç kelime bulunuyor, akıllıda kaç.

**ATS formu:** Workday'in "Autofill with Resume" özelliğine benzer şekilde, ATS'nin CV'den dolduracağı alanlar: ad, soyad, e-posta, telefon, şehir, LinkedIn, işler (unvan, şirket, başlangıç, bitiş), eğitim (okul, derece, bölüm, tarih), beceriler, diller. Basit ve akıllı okuyucuya göre yan yana. Boş ya da yanlış alanlar nedeniyle işaretlenir: "İsim alanına 'SKILLS' yazıldı, çünkü basit okuyucu ilk satırı isim sayıyor."

**Tutarlılık:** Formdaki cevaplarla CV'den okunanlar arasındaki çelişkiler (derece, yıl, dil seviyesi) listelenir.

**İK araması (2. aşama):** İlanın en önemli kelimelerinden 2–3 olası boolean arama üretilir (ör. `"customer service" AND (Zendesk OR CRM) AND İstanbul`). CV'nin bu aramalarda birebir ve akıllı eşleştirmeyle çıkıp çıkmadığı gösterilir.

### 6.8 Kapı 4: İlk bakış

İnsan gözünün ilk birkaç saniyede yakaladığı şeyler. Her biri önem derecesi (sorun / uyarı / bilgi), nedeni ve önerisiyle:
- Son unvan işlevini söylüyor mu, ilanın rol ailesiyle ilgili mi?
- Son işin bitiş tarihi: "X aydır çalışmıyor görünüyor."
- 6 aydan uzun boşluklar.
- Özetin ilk cümlesi hedef rolü söylüyor mu? Özet başka bir alana geçmek istediğini söylüyorsa (ör. müşteri hizmetleri ilanında "pazarlamaya geçiyorum"): "Özetin bu işten uzaklaşmak istediğini söylüyor."
- Ölçülebilir başarılar: maddelerde rakam ya da yüzde var mı ("günde 80+ talep", "%15 artış")?
- Eğitimde derece ya da tarih eksik mi?
- Tarih biçimleri tutarlı mı?
- Sayfa sayısı (2'den fazlaysa uyarı).
- İlanın dili ile CV'nin dili farklı mı?
- (Bilgi) İngilizce ve uluslararası ilanlarda fotoğraf ve doğum tarihi genelde beklenmez. Fotoğraf tespiti yapılabiliyorsa gösterilir (geliştiricinin kararı).

Görünüm: CV'nin ilk sayfası; ilk bakışta görülen alanlar (isim, son unvan, şirket, tarihler, özetin ilk satırı) vurgulu.

### 6.9 Rapor

- Her kapı için durum (✔ geçti / ✖ elendin / ⚠ risk), en önemli nedenler ve kaynakları.
- **Değiştirebileceklerin:** düzeltmeler ve etkileri.
- **Değiştiremeyeceklerin:** dürüst bir cümle, ör. "5 yıl şartı: bu ilan şimdilik sana uygun değil."
- Her rakamın yanında etiket: **gerçek** (CV'den çıkan metin, ilandaki şart), **simülasyon** (havuz, sıra), **varsayım** (ağırlıklar, K, zaman katsayısı).
- Yazdırma dostu görünüm (tarayıcıdan PDF olarak kaydedilebilir).

### 6.10 Sürüm karşılaştırma (3. aşama)

- Birden fazla CV sürümü yerelde saklanır (IndexedDB: dosya + okunmuş kayıt + etiket, ör. "Müşteri hizmetleri", "Süpervizör", "Pazarlama").
- Aynı ilana karşı 2–3 sürüm yan yana: kapı sonuçları, sıra aralığı, kelime kapsaması, ilk bakış uyarıları ve makinenin okuduğu metnin farkı.
- Matris: sürümler × kayıtlı ilanlar. "Hangi CV hangi ilana?" sorusunun cevabı.
- LinkedIn profili testi: LinkedIn'deki "PDF olarak kaydet" ile indirilen profil PDF'i de bir sürüm gibi test edilebilir (İK önce profili görür).

### 6.11 Başvuru hunisi (3. aşama)

**Girdi:** LinkedIn "Job Tracker"daki başvurular (Applied) listesinin sayfa sayfa kopyalanmış metni. Araç sayfalar arasındaki tekrarları ayıklar. İngilizce arayüzde bir kaydın biçimi (hayali örnek):

```
Customer Experience Specialist

Örnek Teknoloji A.Ş. · Istanbul (On-site)

Applied 1mo ago

(No longer accepting applications)

Application viewed

Add note
```

Unvan bazen iki kez gelir ("... (Verified job)" satırının ardından). Durum satırı yoksa başvuru görüntülenmemiştir; "Resume downloaded" ayrı bir durumdur. "Add note" kayıtları ayırır. Parantez içindeki satır ilanın durumudur ("Posted 1mo ago", "No longer accepting applications").

**Çıktılar**
- Huni: başvurdu → görüntülendi → CV indirildi → görüşme (görüşme sayısını kullanıcı girer).
- Rol ailesine göre tablo ve açılma oranları.
- Aynı şirkete birden fazla başvuru, özellikle farklı rol ailelerine. Kendi ATS'sini kullanan şirketler adayın bütün başvurularını tek profilde görür; bu "her şeye başvuruyor" izlenimi verir.
- Konum uyumsuzlukları: kullanıcının şehri dışındaki ve yurt dışındaki ofis işleri.
- Dil uyumsuzluğu: Türkçe ilan + İngilizce CV (CV'nin dili yüklü CV'den anlaşılır).
- Anlık görüntüler: Her yapıştırma tarihiyle yerelde saklanır; iki görüntü arasında önce/sonra karşılaştırması yapılır.
- Çekince: "Şirket başvuruyu kendi ATS'sinde açtıysa LinkedIn 'görüntülendi' göstermeyebilir; gerçek oran biraz daha yüksek olabilir."

### 6.12 Perde arkası ve ATS 101

- Her kapının katlanabilir bir **"Perde arkası"** paneli var: gerçek sistemler bu aşamada ne yapar (LinkedIn; Workday, Greenhouse, Lever, Taleo gibi ATS'ler; Kariyer.net), araçta neyin gerçek neyin simülasyon olduğu ve yaygın efsaneler (%75 efsanesi, beyaz yazı numarası, "ATS reddetti" ile "kimse bakmadı" farkı).
- **ATS 101** sayfası: dört kapının çizimi, kısa bir sözlük (ATS, okuyucu / parser, eleme sorusu, olmazsa olmaz, anahtar kelime, boolean arama, Kolay Başvuru, "şartları karşılamıyor" grubu) ve çekinceler.
- İddialar dikkatli bir dille yazılır ("genellikle", "çoğu şirkette"). Kesin konuşulan yerlerde herkese açık bir kaynağa (ör. LinkedIn Yardım sayfaları) bağlantı verilir. Metinler bize ait; başka kaynaklardan metin kopyalanmaz.

## 7. Metin eşleştirme kuralları (ortak)

- **Katlama (folding):** küçük harfe çevirme; ı, İ, I → i; ş → s; ğ → g; ü → u; ö → o; ç → c; â, î, û → a, i, u. Akıllı okuyucuda "ﬁ/ﬂ" bitişik harfleri de açılır. Böylece "Müşteri" ile "musteri", "İstanbul" ile "Istanbul" eşleşir.
- **Kelime sınırı:** Eşleşme kelime dizileri üzerinde yapılır, harf dizisi içinde değil ("excel" ≠ "excellence").
- **Üç eşleştirici:**
  1. **Alt dizgi:** En saf yöntem. Sadece "yanlış eşleşme" grubunu göstermek için çalışır.
  2. **Birebir:** Katlanmış kelime dizileri. Eski tip ATS.
  3. **Akıllı:** Birebir + eş anlamlı grupları + Türkçe ↔ İngilizce karşılıklar + hafif Türkçe ek ayıklama.
- **Hafif Türkçe ek ayıklama:** 5 harften uzun kelimelerde sık ekler sondan ayıklanır (-lar/-ler, -ları/-leri, -da/-de/-ta/-te, -dan/-den/-tan/-ten, -nda/-nde, -ın/-in/-un/-ün, -ı/-i/-u/-ü, -a/-e, -yla/-yle, -sı/-si...). Kök en az 4 harf kalır. Amaç kusursuz bir kök bulucu değil: "müşteri hizmetlerinde" ile "müşteri hizmetleri" eşleşsin, "excellence" ise "excel"e dönüşmesin. Kurallar testlerle sınırlanır.
- **Eş anlamlı grupları** veri dosyasındadır. Örnekler: {customer service, customer support, müşteri hizmetleri, müşteri desteği}, {call center, contact center, çağrı merkezi}, {team leader, team lead, takım lideri, ekip lideri}, {CRM, customer relationship management, müşteri ilişkileri yönetimi}.

## 8. Veri ve sözlükler

Hepsi `src/veri/` altında, açıklamalı TypeScript / JSON dosyaları:
- Bölüm başlıkları (TR/EN), ay adları (TR/EN), devam ifadeleri.
- Rol aileleri: unvan kalıpları, beceri sözlükleri, eş anlamlı grupları (TR ↔ EN).
- Şart kalıpları; olmazsa olmaz ve artı işaret kelimeleri.
- Dil seviyesi eşlemeleri (CEFR, LinkedIn ölçeği, Türkçe ifadeler).
- Havuz varsayılanları (rol ailesine göre bileşim, ilgisiz başvuran oranı, dağılımlar).
- Düzeltme kataloğu.
- LinkedIn sayfa kalıpları (İngilizce; Türkçe deneysel).

**Örnek veri** (repoda, tamamen hayali):
- Bir betik `pdf-lib` ile örnek CV PDF'leri üretir: tek sütunlu temiz CV; iki sütunlu CV; Canva benzeri CV (dosya sırası görünüşün tersine, aşağıdan yukarı). Hayali kişiler (ör. "Deniz Örnek") ve hayali şirketler.
- Örnek ilanlar: Müşteri Hizmetleri Uzmanı (EN), Müşteri Hizmetleri Takım Lideri (TR), Dijital Pazarlama Uzmanı (EN), Satış Temsilcisi (TR). LinkedIn sayfa çerçevesiyle (başvuru sayısı, istatistikler) ve hayali şirketlerle.
- Örnek başvuru listesi (huni için), hayali.
- "Örnekle dene" düğmesi bunları yükler. Böylece uygulama kişisel veri olmadan tanıtılabilir ve denenebilir.

## 9. Gizlilik

- Çalışma anında hiçbir ağ isteği yok (uygulamanın kendi dosyaları hariç). Mümkünse bir Content-Security-Policy meta etiketiyle dış bağlantılar kapatılır.
- Arayüzde kısa bir not: "CV'n bu cihazdan çıkmaz", nasıl doğrulanacağıyla birlikte (tarayıcının geliştirici araçlarındaki Ağ sekmesi).
- Veriler IndexedDB'de; "Tüm verilerimi sil" düğmesi.
- Repo: `.gitignore`'da `kisisel/`. Gerçek CV, gerçek ilan metinleri ve başvuru listeleri sadece orada ya da repo dışında durur. Her commit'ten önce `git status`.
- `gizlilik-kontrol` betiği (Claude'un kararı): commit'e eklenecek dosyalarda `example.com` dışında bir e-posta adresi, telefon numarası ya da örnek veri klasörü dışında bir PDF/DOCX varsa uyarır.

## 10. Teknik yapı

- **Çekirdek (`src/motor/`):** Saf TypeScript, React'ten bağımsız, birim testli.
  - `metin/`: katlama, kelimelere ayırma, eşleştiriciler
  - `pdf/`: metin öğelerini çıkarma, üç okuyucu, uyarılar
  - `docx/`
  - `cv/`: bölümler, alanlar, tarihler, deneyim → `AdayKaydi` (kaynak bilgisiyle)
  - `ilan/`: üst bilgi, istatistikler, şartlar, kelimeler → `IlanAnalizi`
  - `kapilar/`: `kapi1`, `kapi2` (havuz, puan, çoklu havuz, düzeltmeler, en kısa yol), `kapi3` (kelimeler, ATS formu, tutarlılık), `kapi4` (ilk bakış)
  - `rapor/`, `huni/`
  - `rastgele/`: tohumlu üreteç ve hash
- **Arayüz (`src/arayuz/`):** React bileşenleri. Zustand deposu girdileri tutar: CV dosyaları, kişi bilgileri, ilan metni, ağırlıklar, K, düzeltme kutuları, kullanıcının düzelttiği şartlar. Sonuçlar girdilerden türetilir.
- **Açıklamasız sonuç yok:** Her sonuç nesnesi kendi açıklamasını taşır, arayüz onu gösterir.
- pdf.js kendi çalışanında (worker) çalışır. Çoklu havuz hesabı arayüzü dondurursa Web Worker'a taşınır (geliştiricinin kararı).

Temel tipler (taslak):

```ts
type Etiket = 'gercek' | 'simulasyon' | 'varsayim';
type Okuyucu = 'basit' | 'satir' | 'akilli';

interface Kaynak { okuyucu: Okuyucu; satirlar: number[]; kural: string }
interface Alan<T> { deger: T | null; kaynak?: Kaynak; guven: 'yuksek' | 'orta' | 'dusuk' }

interface Sonuc<T> {
  deger: T;
  neden: string;     // insan için tek cümle
  kural: string;     // hangi kural çalıştı
  etiket: Etiket;
  kaynak?: Kaynak;
}

interface Sart {
  id: string;
  tur: 'deneyim' | 'yoneticilik' | 'egitim' | 'dil' | 'askerlik' | 'ehliyet'
     | 'konum' | 'calisma-duzeni' | 'beceri' | 'kisisel-beceri';
  deger: unknown;    // türüne göre: { minYil, alan }, { dil, seviye } ...
  guc: 'olmazsa-olmaz' | 'arti';
  kaynakCumle: string;
  kural: string;
  kullaniciDuzeltti: boolean;
}
```

## 11. Test

- **Birim testleri (Vitest):** katlama ve kelimelere ayırma; üç eşleştirici (birebir, eş anlamlı, Türkçe ek, yanlış eşleşme); TR/EN tarih ayrıştırma; deneyim ve boşluk hesabı; bölüm tespiti; alan çıkarma; şart çıkarma ve sınıflandırma; Kapı 1 kararları; puan formülü; aynı tohumla aynı havuz; çoklu havuz istatistikleri; en kısa yol araması; LinkedIn ilan sayfası ve başvuru listesi ayrıştırma.
- **PDF fixture'ları:** `pdf-lib` ile üretilen örnek CV'ler; dosya sırası bilerek ayarlanır (Canva benzeri aşağıdan yukarı, iki sütun). Testler her okuyucunun okuma sırasını doğrular. Testler Node'da pdf.js'in `legacy` derlemesiyle çalışır.
- **Yerel elle test:** Kullanıcının gerçek CV'siyle, repo dışında. Beklenen gözlemler: basit okuyucu ismi "SKILLS" bulur, sayfayı aşağıdan yukarı okur, tarihler unvanlara yapışıktır; akıllı okuyucu bunları düzeltir.

## 12. Aşamalar

Yayın hattı 1. aşamanın başında kurulur. Böylece kullanıcı ilk ekrandan itibaren canlı test edebilir ve her aşamanın sonunda uygulama GitHub Pages'te canlıdır.

1. **Çekirdek:** Uygulama iskeleti, Türkçe arayüz, gizlilik; CV okuma (üç okuyucu, okuma sırası katmanı, uyarılar, aday kaydı); aday bilgileri formu; ilan analizi; Kapı 1; Kapı 3 (kelime raporu, ATS formu, tutarlılık); temel rapor; örnek veri ve "Örnekle dene"; bu kısımların "Perde arkası" panelleri ve ATS 101.
2. **Başvuran listesi ve ilk bakış:** Kapı 2 (havuz, formül, kaydırıcılar ve hazır ayarlar, çoklu havuz, kart görünümü, düzeltmeler, en kısa yol); Kapı 4; İK araması; raporun tamamı.
3. **Huni ve sürümler:** Başvuru hunisi (anlık görüntülerle); sürüm karşılaştırma ve matris; LinkedIn profil PDF testi.

## 13. Yayın

- GitHub'da `Atovski/ATS` (public) deposu ilk kodla birlikte oluşturulur.
- GitHub Actions: `main` her güncellendiğinde test + derleme + GitHub Pages'e yayın.
- Türkçe README: ne olduğu, gizlilik sözü, neyin gerçek neyin simülasyon olduğu, yerelde çalıştırma (`npm install`, `npm run dev`), LinkedIn ile bağlantısı olmadığı ve veri çekmediği.
- Lisans: MIT (Claude'un kararı).

## 14. Claude'un verdiği kararlar (okurken kontrol et)

Bunlar konuşmada kararlaştırılmadı; itiraz edilebilir:

1. Çalışma adı "ATS Röntgeni".
2. Kapı 2 sayıları: ağırlıklar 25/30/20/10/10/5 ve hazır ayarlar; K = 25; zaman katsayısı tablosu; "100'den fazla" için 200 kişi; ilgisiz başvuran oranı %30; bileşen eşikleri (konum, dil, güncellik).
3. İşaret kelimesi olmayan şartlarda olmazsa olmaz / artı varsayılanı (§6.4); aralıklarda alt sınırın şart sayılması.
4. Dil seviyesi eşlemesi (Professional Working ≈ B2 vb.) ve belirsiz ifadelerin düşük seviyeye eşlenmesi.
5. "Çizgiyi geçmenin en kısa yolu" özelliği (prototipten çıkan ders).
6. Kapı 1'de elenince sonraki kapıların "geçseydin" diye yine hesaplanması.
7. DOCX için iki okuma (basit / tam).
8. İK araması (boolean) 2. aşamada.
9. Hayali kartlarda ve örnek verilerde gerçek şirket adı kullanılmaması; kartın LinkedIn görünümünü kopyalamaması.
10. Lisans MIT; `gizlilik-kontrol` betiği.

## 15. Geliştiriciye bırakılanlar

- Sayfa düzeni, görsel tasarım, gezinti yapısı, grafik kütüphanesi (ya da düz SVG).
- Okuyucuların eşikleri (satır yükseklik toleransı, sütun boşluğu tespiti, okuma sırası "zıplama" eşiği).
- Ek listesinin ve eş anlamlı gruplarının tam içeriği (testlerle).
- Unvan benzerliğinin iç payları (rol ailesi / kelime örtüşmesi / kıdem).
- Hayali havuzdaki dağılımların ince ayarı (§6.6'daki ilkelere uyarak) ve eşit puanlarda sıralama.
- Fotoğraf tespiti, Web Worker kullanımı, yazdırma görünümünün ayrıntıları.
- Açıklama metinlerinin son hali (Türkçe, sade).
