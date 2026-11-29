# ATS Röntgeni

Bir iş başvurusunun arka planda geçtiği adımları tek tek gösteren eğitici bir **"cam kutu" ATS simülatörü**.

CV'ni yüklersin, LinkedIn'deki ilanı yapıştırırsın, birkaç soruyu cevaplarsın. Araç başvuruyu dört kapıdan geçirir ve her kapıda ne olduğunu, **neden** olduğunu ve neyi değiştirirsen sonucun nasıl değişeceğini gösterir.

**Canlı adres:** https://atovski.github.io/ATS/

## Dört kapı

| Kapı | Ne olur |
|---|---|
| 1. Eleme soruları | İlandaki olmazsa olmaz şartlar soru olarak sorulur. Tutmayan başvuru sessizce "şartları karşılamıyor" grubuna düşer. |
| 2. Başvuran listesi | Başvurular sıralanır; İK baştan bakar ve bir yerde durur. Altta kalan reddedilmez, sadece hiç açılmaz. |
| 3. CV açılır | CV açılır ya da şirketin ATS'sine aktarılıp okunur: kelime araması, form alanları. |
| 4. İlk bakış | İnsan birkaç saniye göz gezdirir. |

## Gizlilik

- Her şey tarayıcında çalışır. Sunucu yok; **CV'n bu cihazdan çıkmaz.** Analitik, dış font ya da üçüncü parti betik yok.
- Doğrulamak için tarayıcının geliştirici araçlarındaki **Ağ (Network)** sekmesine bakabilirsin: CV yüklerken dışarıya hiçbir istek gitmez.
- Veriler yalnızca tarayıcının kendi deposunda (IndexedDB) durur. "Tüm verilerimi sil" düğmesi hepsini siler.

## Ne gerçek, ne simülasyon?

- **Gerçek:** CV'nden okunan metin (gerçek bir PDF metin çıkarıcıyla), ilandaki şartlar, eleme soruları, kelime eşleşmesi.
- **Simülasyon:** Başvuran listesindeki sıra. Gerçek başvuranları sadece işveren görür; araç ilan sayfasındaki özet istatistiklere göre ayarlanmış hayali bir havuz kullanır.
- **Varsayım:** Puan ağırlıkları, İK'nın kaç kişiye baktığı gibi sayılar. Ekranda her rakamın yanında bu etiketlerden biri yazar.

Bu araç belirli bir şirketin gerçek kararını tahmin etmez. Amaç, bu sistemlerin bir başvuruyu nasıl okuduğunu, elediğini ve sıraladığını görmek.

## LinkedIn ile ilişkisi

LinkedIn'le bir bağlantısı yoktur ve LinkedIn'den veri çekmez. İlan metnini sen kopyalayıp yapıştırırsın.

## Yerelde çalıştırma

Node.js 24 gerekir.

```bash
npm install
npm run dev
```

Testler: `npm test`. Commit öncesi kişisel veri taraması: `npm run gizlilik`.

## Lisans

MIT
