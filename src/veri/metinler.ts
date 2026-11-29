// Arayüzde ve sonuçlarda görünen Türkçe metinler. İddialar dikkatli bir dille yazılır.
import type { UyariKodu } from '../motor/tipler';

export const UYARI_METINLERI: Record<UyariKodu, { baslik: string; neden: string; oneri: string }> = {
  'metin-katmani-yok': {
    baslik: 'Metin katmanı yok',
    neden: 'Dosyada okunabilir metin yok; büyük ihtimalle resim olarak kaydedilmiş ya da taranmış. ATS seni boş bir CV olarak görür.',
    oneri: 'CV\'yi Word, Google Docs ya da Canva\'dan "PDF olarak indir" ile yeniden kaydet; metni seçip kopyalayabildiğin bir PDF olsun.',
  },
  'okuma-sirasi': {
    baslik: 'Okuma sırası görünüşten farklı',
    neden: 'Bu okuyucu metni sayfada gördüğün sırayla okumuyor. Bölümler karışır; isim, unvan ve tarihler yanlış alanlara yazılabilir.',
    oneri: 'Tek sütunlu, metin kutusu kullanmayan basit bir düzen dene. Canva gibi araçlarda öğelerin dosyaya yazılma sırası görünüşten farklı olabilir.',
  },
  'yapisik-kelime': {
    baslik: 'Yapışık kelimeler',
    neden: 'Ayrı duran parçalar boşluksuz birleşmiş. Yapışık kelime aramada bulunmaz; tarih ve unvan da doğru ayrılamaz.',
    oneri: 'Tarihi ve unvanı aynı satırda ayrı metin kutularına koyma; aynı metin kutusunda aralarına boşluk ya da ayraç ( | ) koy.',
  },
  'etiket-kopuk': {
    baslik: 'Etiketle değer ayrı düştü',
    neden: '"LinkedIn:" gibi bir etiket okunuyor ama değeri hemen arkasından gelmiyor. ATS değeri etiketle eşleştiremeyebilir.',
    oneri: 'Etiketle değeri aynı satıra ve aynı metin kutusuna yaz ya da etiketi tamamen kaldır (e-posta ve telefon zaten tanınır).',
  },
  'iletisim-eksik': {
    baslik: 'Basit okuyucu iletişim bilgisini bulamıyor',
    neden: 'Akıllı okuyucunun bulduğu e-posta ya da telefonu basit okuyucu bulamıyor ya da yanlış okuyor. Eski tip ATS sana ulaşamaz.',
    oneri: 'E-posta ve telefonu sayfanın en üstüne, düz metin olarak, başka bir şeye yapıştırmadan yaz.',
  },
  'bozuk-karakter': {
    baslik: 'Bozuk ya da özel karakterler',
    neden: 'Metinde karşılığı olmayan karakterler ya da "ﬁ" gibi bitişik harfler var. Basit aramada "ofﬁce" ile "office" aynı kelime sayılmaz.',
    oneri: 'Standart bir yazı tipi kullan (Arial, Calibri gibi); süslü yazı tiplerinden ve simgelerden kaçın.',
  },
  'iki-sutun': {
    baslik: 'İki sütunlu düzen',
    neden: 'Akıllı okuyucu sütunları ayırabiliyor ama konuma göre okuyan eski okuyucular sütunları satır satır karıştırır.',
    oneri: 'Mümkünse tek sütuna geç; değilse önemli bilgileri (isim, iletişim, son iş) ana sütunun en üstüne koy.',
  },
  'tekrar-eden-ust-alt': {
    baslik: 'Her sayfada tekrar eden üst/alt bilgi',
    neden: 'Aynı satır birden fazla sayfanın üstünde ya da altında geçiyor. Bazı ATS\'ler bunu içeriğin bir parçası sanar.',
    oneri: 'Üst ve alt bilgiye önemli bilgi koyma; iletişim bilgilerini sayfanın içine yaz.',
  },
  'uzun-cv': {
    baslik: 'CV 2 sayfadan uzun',
    neden: 'İK ilk bakışta birkaç saniye ayırır; uzun CV\'de önemli bilgi gözden kaçar.',
    oneri: 'Son 10 yıla ve ilanla ilgili işlere odaklanıp 1–2 sayfaya indir.',
  },
  'docx-kayip': {
    baslik: 'Bazı ATS\'lerde kaybolan metin',
    neden: 'Üst/alt bilgi, metin kutusu ya da tablodaki metni sadece ana metni okuyan ATS\'ler görmez.',
    oneri: 'İletişim bilgileri gibi önemli metinleri üst bilgiden ve metin kutularından çıkarıp ana metne yaz.',
  },
};

export const OKUYUCU_ADLARI = { basit: 'Basit okuyucu', satir: 'Satır okuyucu', akilli: 'Akıllı okuyucu' } as const;

export const CV_HATA_METINLERI: Record<'bos-dosya' | 'bozuk' | 'parolali' | 'desteklenmiyor', string> = {
  'bos-dosya': "Dosya boş. CV'nin kaydedilmiş hâlini yükle.",
  bozuk: 'Dosya açılamadı: bozuk ya da aslında PDF/DOCX değil. CV\'yi yeniden "PDF olarak indir" ile kaydedip tekrar yükle.',
  parolali: "Bu PDF parolayla korunuyor. ATS'ler de parolalı dosyayı okuyamaz; parolasız bir kopya yükle.",
  desteklenmiyor: "Bu dosya türü desteklenmiyor. PDF ya da DOCX yükle (eski .doc dosyasını Word'de DOCX olarak kaydedebilirsin).",
};
