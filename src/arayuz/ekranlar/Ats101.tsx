import { EtiketRozeti } from '../bilesenler/ortak';

const KAPILAR = [
  { no: 1, ad: 'Eleme soruları', ne: 'İlandaki olmazsa olmaz şartlar soru olarak sorulur. Tutmayan başvuru sessizce "şartları karşılamıyor" grubuna düşer.', kim: 'LinkedIn, işverenin seçtiği sorularla' },
  { no: 2, ad: 'Başvuran listesi', ne: 'Başvurular uygunluğa göre sıralanır. İK baştan bakar ve bir yerde durur. Altta kalan reddedilmez, sadece hiç açılmaz.', kim: 'LinkedIn sıralaması ve İK' },
  { no: 3, ad: 'CV açılır', ne: 'CV açılır ya da şirketin ATS\'sine aktarılıp okunur. Kelime araması yapılır, form alanları doldurulur.', kim: 'Şirketin ATS\'si (Workday, Greenhouse vb.) ve İK' },
  { no: 4, ad: 'İlk bakış', ne: 'İnsan birkaç saniye göz gezdirir: son unvan, tarihler, boşluklar, özetin ilk cümlesi.', kim: 'İK' },
];

const SOZLUK: [string, string][] = [
  ['ATS', 'Başvuru takip sistemi (Applicant Tracking System). Şirketin başvuruları topladığı, sakladığı ve aradığı yazılım.'],
  ['Okuyucu (parser)', 'CV dosyasındaki metni çıkarıp isim, işler, eğitim gibi alanlara ayıran program. Farklı okuyucular aynı dosyayı farklı okuyabilir.'],
  ['Eleme sorusu', 'Başvuru sırasında sorulan, cevabı otomatik değerlendirilen soru ("Kaç yıl deneyiminiz var?").'],
  ['Olmazsa olmaz', 'İşverenin şart koştuğu nitelik. Tutmazsa başvuru ayrı bir gruba düşer.'],
  ['Artı', 'Tercih sebebi olan nitelik. Yoksa elenmezsin ama sıralamada geride kalabilirsin.'],
  ['Anahtar kelime', 'İK\'nın ATS\'de aradığı terim (ör. "Zendesk", "müşteri hizmetleri").'],
  ['Boolean arama', '"customer service" AND (Zendesk OR CRM) gibi VE / VEYA ile kurulan arama.'],
  ['Kolay Başvuru', 'LinkedIn\'de tek tıkla başvuru. Çok kolay olduğu için ilanlara ilgisiz başvuru da çok gelir.'],
  ['"Şartları karşılamıyor" grubu', 'Eleme sorusuna uymayan başvuruların toplandığı grup. İK bu grubu çoğu zaman açmaz.'],
];

export function Ats101() {
  return (
    <section className="ekran">
      <h2>ATS 101</h2>
      <p className="giris">
        Başvurun genellikle tek bir "ATS reddetti" anında değil, sessiz adımlarda kaybolur. LinkedIn Kolay Başvuru'da yol kabaca dört kapıdan geçer.
      </p>
      <ol className="kapilar">
        {KAPILAR.map(k => (
          <li key={k.no} className="kapi-satiri">
            <div className="kapi-no" aria-hidden="true">
              {k.no}
            </div>
            <div className="kapi-govde">
              <h3>
                Kapı {k.no}: {k.ad}
              </h3>
              <p>{k.ne}</p>
              <p className="soluk">Gerçekte kim yapar: {k.kim}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="panel">
        <h3>Sık duyulan efsaneler</h3>
        <ul className="oneriler">
          <li>
            <strong>"CV'lerin %75'i ATS'de elenir."</strong> Kaynağı belirsiz bir pazarlama iddiası. Çoğu ATS kendi kendine reddetmez; eleme genellikle eleme
            sorularında, sıralamada ve insanın kısa bakışında olur.
          </li>
          <li>
            <strong>"Beyaz yazıyla gizli kelime eklersem geçerim."</strong> Makine o metni görür, İK da ATS'deki metin görünümünde görür. Çoğu zaman ters teper.
          </li>
          <li>
            <strong>"Ses çıkmadıysa ATS reddetmiştir."</strong> Çoğu zaman kimse bakmamıştır: başvuru sıralamada altta kalmış ya da "şartları karşılamıyor"
            grubuna düşmüştür. İkisinin çaresi farklıdır.
          </li>
        </ul>
      </div>

      <div className="panel">
        <h3>Sözlük</h3>
        <dl className="sozluk">
          {SOZLUK.map(([t, a]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="panel">
        <h3>Bu araçta ne gerçek, ne simülasyon?</h3>
        <ul className="oneriler">
          <li>
            <EtiketRozeti etiket="gercek" /> CV'nden okunan metin (gerçek bir PDF metin çıkarıcıyla), ilandaki şartlar, eleme soruları, kelime eşleşmesi.
          </li>
          <li>
            <EtiketRozeti etiket="simulasyon" /> Başvuran listesindeki sıra (2. aşamada). Gerçek başvuranları sadece işveren görür; araç hayali bir havuz kullanır.
          </li>
          <li>
            <EtiketRozeti etiket="varsayim" /> Dil seviyesi eşlemeleri, işaret kelimesi olmayan şartların olmazsa olmaz sayılması gibi açıkça seçilmiş kurallar.
          </li>
        </ul>
        <p className="soluk">
          Araç belirli bir şirketin gerçek kararını tahmin etmez. Her şirket farklı ayarlar kullanır; buradaki kurallar bir öğrenme modelidir. LinkedIn ile
          bağlantısı yoktur ve LinkedIn'den veri çekmez.
        </p>
      </div>
    </section>
  );
}
