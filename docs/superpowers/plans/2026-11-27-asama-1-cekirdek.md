# ATS Röntgeni 1. Aşama (Çekirdek) Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Hedef:** CV'yi üç okuyucuyla okuyan, ilanı analiz eden, Kapı 1 (eleme soruları) ve Kapı 3 (CV açılır) sonuçlarını nedenleriyle gösteren, GitHub Pages'te canlı çalışan ilk sürüm.

**Mimari:** `src/motor/` saf TypeScript çekirdek (React'ten bağımsız, Vitest ile Node'da test edilir); `src/arayuz/` React + Zustand. CV okuma asenkron (pdf.js), geri kalan her şey girdilerden senkron türetilir. Örnek CV'ler `pdf-lib` ile üretilir; aynı üretici hem testlerde hem "Örnekle dene"de kullanılır.

**Teknoloji:** Vite 8, React 19, TypeScript, Zustand 5, Vitest 5, pdfjs-dist 6, mammoth, JSZip, idb-keyval; geliştirmede pdf-lib + @pdf-lib/fontkit, tsx.

**Tasarım dokümanı:** `docs/superpowers/specs/2026-11-27-ats-simulator-design.md` (bu plan onu uygular; ikisi birlikte okunur).

## Genel kısıtlar

- Tamamen tarayıcıda. Çalışma anında ağ isteği yok (uygulamanın kendi dosyaları hariç); analitik, dış font, CDN yok; pdf.js çalışanı paketin içinde.
- Vite `base: '/ATS/'`; yayın adresi `https://atovski.github.io/ATS/`.
- Node 24. Paket sürümleri kurulum günü npm'in çözdüğü sürümler; `package-lock.json` commit'lenir.
- Arayüz metinleri Türkçe. Kod tanımlayıcıları tasarımın §10'undaki Türkçe adlarla, ASCII (ör. `AdayKaydi`, `kapi1`).
- Kişisel veri yok. Örnekler hayali: "Deniz Örnek", "Örnek Çağrı Merkezi A.Ş.", `deniz.ornek@example.com`, `+90 555 000 00 00`. `kisisel/` gitignore'da. Her commit'ten önce `git status` ve `npm run gizlilik`.
- Belirlenimci: "bugün"e bağlı her motor fonksiyonu `bugun: Date` parametresi alır; testler `new Date('2026-11-27T12:00:00Z')` kullanır.
- Açıklamasız sonuç yok: her karar `neden` ve `kural` metni taşır; rakamlar `Etiket` ('gercek' | 'simulasyon' | 'varsayim') taşır.
- Arayüz LinkedIn'in görünümünü ya da markasını taklit etmez; örneklerde gerçek şirket adı yok.
- Commit mesajları `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` satırıyla biter.

## İnceleme odağı

Tasarımın ima ettiği ama görev testlerinin doğal olarak kapsamadığı, kullanıcıyı en çok yakabilecek beş durum (en olasısı önce). Her birinin testi sahibi olan göreve eklendi.

1. **Gerçek Canva CV'si** (iki sütun, aşağıdan yukarı dosya sırası, gömülü özel font). Sentetik örnekler bunu tam taklit etmeyebilir. Beklenen: akıllı okuyucu ismi ve işleri doğru bulur; basit okuyucu ismi "SKILLS" sanar. → Görev 17'deki repo dışı yerel betik.
2. **LinkedIn'den kopyalanan gürültülü ilan metni** ("Show more", "About the company" sonrası, benzer ilanlar, emoji ve madde işaretleri, tekrarlanan satırlar). Beklenen: açıklama doğru kesilir, sayfa çerçevesi şart ya da kelime sayılmaz. → Görev 8, `cerceve gurultusu ayiklanir`.
3. **Bozuk dosya** (PDF olmayan bayt, 0 bayt, parolalı PDF, desteklenmeyen uzantı). Beklenen: çökme yok, Türkçe hata mesajı. → Görev 3 `gecersiz baytta CvOkumaHatasi`, Görev 14 arayüz hata kutusu.
4. **Sorunlu tarihler** (tarihsiz iş, tek tarih, "Present"/"Halen", ters sıra, gelecek tarih). Beklenen: deneyim negatif ya da NaN olmaz; tarihsiz iş listede görünür ama süreye eklenmez. → Görev 7, `sorunlu tarihler`.
5. **Şart bulunamayan ilan** (başlıksız kısa düz metin). Beklenen: Kapı 1 "olmazsa olmaz şart bulunamadı" der ve kullanıcıya şart eklemeyi önerir; kelime listesi en azından unvandan dolar. → Görev 9 `sartsiz ilan`, Görev 11 `sart yoksa gecer`.

---

## Dosya yapısı

```
.github/workflows/yayin.yml        test + derleme + Pages yayını
scripts/gizlilik-kontrol.mjs        commit öncesi kişisel veri taraması
scripts/ornekleri-uret.ts           public/ornekler/*.pdf üretir (tsx)
ornekler/ornekCv.ts                 hayali CV içeriği + üç düzende PDF üretici
public/ornekler/                    üretilen PDF'ler (gitignore'da)
src/main.tsx, index.html, src/stil.css
src/motor/
  tipler.ts                         ortak tipler (görevler büyütür)
  metin/katla.ts                    katlama, kelimelere ayırma
  metin/kok.ts                      hafif Türkçe/İngilizce ek ayıklama
  metin/eslestir.ts                 alt dizgi, birebir, akıllı eşleştirici
  metin/hash.ts                     FNV-1a (kararlı kimlikler)
  pdf/cikar.ts                      pdf.js → PdfBelgesi
  pdf/okuyucular.ts                 basit, satır, akıllı okuyucu
  pdf/uyarilar.ts                   metin katmanı uyarıları
  docx/oku.ts                       mammoth (basit) + JSZip (tam)
  cv/tarih.ts                       tarih aralığı ayrıştırma
  cv/bolumler.ts                    bölüm başlığı tespiti
  cv/alanlar.ts                     isim, iletişim, işler, eğitim, beceri, dil, ehliyet, askerlik
  cv/deneyim.ts                     toplam, boşluk, alan, yöneticilik
  cv/kayit.ts                       OkumaSonucu → AdayKaydi
  ilan/ustBilgi.ts                  üst bilgi, istatistikler, açıklama ayıklama
  ilan/sartlar.ts                   şart çıkarma ve sınıflandırma
  ilan/kelimeler.ts                 rol ailesi, anahtar kelimeler
  ilan/analiz.ts                    ilanAnalizEt + duzeltmeleriUygula
  bilgiler.ts                       aday bilgileri formu modeli
  kapilar/kapi1.ts
  kapilar/kapi3.ts
  rapor/rapor.ts
  akis.ts                           girdiler → bütün sonuçlar
src/veri/
  bolumBasliklari.ts, aylar.ts, esAnlamlilar.ts, rolAileleri.ts,
  sartKaliplari.ts, dilSeviyeleri.ts, ornekIlanlar.ts, metinler.ts
src/arayuz/
  depo.ts                           Zustand + IndexedDB
  pdfjsTarayici.ts                  pdf.js çalışan kurulumu
  Uygulama.tsx                      kabuk ve gezinti
  ekranlar/Girdiler.tsx, MakineninGozu.tsx, AdayKaydiEkrani.tsx,
  ekranlar/IlanAnalizi.tsx, Bilgiler.tsx, Kapi1Ekrani.tsx,
  ekranlar/Kapi3Ekrani.tsx, Rapor.tsx, Ats101.tsx
  bilesenler/PerdeArkasi.tsx, EtiketRozeti.tsx, UyariKutusu.tsx, PdfSayfasi.tsx
tests/                              src ile aynı yapıda *.test.ts
```

Vitest ortamı `node`. Motor testleri gerçek PDF gerektirdiğinde `ornekler/ornekCv.ts` ile bellekte PDF üretir ve `pdfjs-dist/legacy/build/pdf.mjs` ile okur. Arayüz görevleri tarayıcı önizlemesiyle doğrulanır.

## Görevler

### Task 1 (Görev 1): Proje iskeleti, gizlilik korumaları ve yayın hattı

**Dosyalar:**
- Oluştur: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/arayuz/Uygulama.tsx` (geçici kabuk), `src/stil.css`, `.gitignore`, `LICENSE`, `README.md`, `scripts/gizlilik-kontrol.mjs`, `.github/workflows/yayin.yml`
- Test: `tests/gizlilik.test.ts`

**Arayüzler:**
- Üretir: `npm run dev | build | test | gizlilik`; `scripts/gizlilik-kontrol.mjs` içinde `export function gizlilikTara(dosyalar: { yol: string; icerik: string }[]): { yol: string; satir: number; tur: 'e-posta' | 'telefon' | 'dosya'; eslesme: string }[]`.

- [ ] **Adım 1: Başarısız testi yaz**

```ts
import { gizlilikTara } from '../scripts/gizlilik-kontrol.mjs';
// Gerçek görünümlü adres ve numara kaynakta durmasın diye parçalardan kurulur (yoksa tarama bu dosyayı da yakalar).
const eposta = ['kisi', 'alan.invalid'].join('@');
const telefon = '+90 599 ' + '123 45 67';
test('gercek e-posta ve telefon yakalanir', () => {
  const b = gizlilikTara([{ yol: 'src/a.ts', icerik: `${eposta}\n${telefon}` }]);
  expect(b.map(x => [x.tur, x.satir])).toEqual([['e-posta', 1], ['telefon', 2]]);
});
test('ornek veriler serbest', () => {
  expect(gizlilikTara([{ yol: 'ornekler/ornekCv.ts', icerik: 'deniz.ornek@example.com +90 555 000 00 00 noreply@anthropic.com' }])).toEqual([]);
});
test('ornek klasoru disindaki PDF ve DOCX yakalanir', () => {
  expect(gizlilikTara([{ yol: 'cv.pdf', icerik: '' }, { yol: 'kisisel2/a.docx', icerik: '' }]).map(x => x.tur)).toEqual(['dosya', 'dosya']);
  expect(gizlilikTara([{ yol: 'public/ornekler/tek-sutun.pdf', icerik: '' }])).toEqual([]);
});
```

- [ ] **Adım 2: Testin başarısız olduğunu gör.** `npx vitest run tests/gizlilik.test.ts` → modül bulunamadı hatası.

- [ ] **Adım 3: İskeleti kur.** Klasör boş olmadığı için Vite şablonu geçici klasörde üretilip dosyaları taşınır (ya da elle yazılır). Bağımlılıklar: `react react-dom zustand pdfjs-dist mammoth jszip idb-keyval`; geliştirme: `vite @vitejs/plugin-react typescript vitest @types/react @types/react-dom pdf-lib @pdf-lib/fontkit tsx`. Betikler: `dev: vite`, `build: tsc --noEmit && vite build` (tsconfig yalnız `src`, `ornekler`, `scripts`'i kapsar; testleri Vitest çalıştırır, tür denetimine girmez), `test: vitest run`, `gizlilik: node scripts/gizlilik-kontrol.mjs`. `vite.config.ts`: `base: '/ATS/'`, React eklentisi, Vitest `environment: 'node'`, `include: ['tests/**/*.test.ts']`, ve sadece derlemede (`apply: 'build'`, `transformIndexHtml`) `<head>`'e eklenen CSP meta etiketi (geliştirmede React'in satır içi betiğini engellemesin diye):

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'
```

`.gitignore`: `node_modules/`, `dist/`, `coverage/`, `kisisel/`, `public/ornekler/*.pdf`, `*.local`. Yazı tipi sistem yığını (dış font yok).

- [ ] **Adım 4: `gizlilikTara`'yı yaz.** Kurallar: e-posta deseni; serbest alan adları `example.com|org|net`, `users.noreply.github.com`, `anthropic.com`. Telefon desenleri `(?:\+90|0)?\s*5\d{2}\s*\d{3}\s*\d{2}\s*\d{2}` ve `\+\d{1,3}(?:[\s-]?\d){8,}`; rakamlarında art arda 6 sıfır olan numara hayali sayılır. `.pdf/.doc/.docx` dosyası `ornekler/` ve `public/ornekler/` dışındaysa `dosya`. Komut satırı: varsayılan `git diff --cached --name-only --diff-filter=ACM`, `--hepsi` ile `git ls-files`; ikili dosyalar ve `package-lock.json` içerik taramasından muaf; bulgu varsa `yol:satır tür eşleşme` yazıp çıkış kodu 1.

- [ ] **Adım 5: Testlerin geçtiğini gör.** `npm test` → 3 test geçer.

- [ ] **Adım 6: Geçici kabuk, README, lisans.** `Uygulama.tsx` başlık "ATS Röntgeni" ve "CV'n bu cihazdan çıkmaz." notunu gösterir. README (Türkçe): ne olduğu, gizlilik sözü, neyin gerçek neyin simülasyon olduğu, `npm install` / `npm run dev`, LinkedIn ile bağlantısı olmadığı ve veri çekmediği, canlı adres. `LICENSE`: MIT, `Copyright (c) 2026 Atovski`.

- [ ] **Adım 7: Derlemeyi doğrula.** `npm run build` başarılı; `grep -c "Content-Security-Policy" dist/index.html` → `1`.

- [ ] **Adım 8: Yayın iş akışı.** `.github/workflows/yayin.yml`: `push` (main) ve `workflow_dispatch`; izinler `contents: read, pages: write, id-token: write`; `concurrency: pages`. `build` işi: `actions/checkout`, `actions/setup-node` (24, npm önbelleği), `npm ci`, `npm run gizlilik -- --hepsi`, `npm test`, `npm run build`, `actions/upload-pages-artifact` (`dist`). `deploy` işi: `environment: github-pages`, `actions/deploy-pages`.

- [ ] **Adım 9: Commit.** `git status` (yalnız iskelet dosyaları), `npm run gizlilik`, sonra:

```bash
git add -A && git commit -m "chore: proje iskeleti, gizlilik kontrolü ve Pages yayını"
```

- [ ] **Adım 10: Repoyu aç, Pages'i aç, gönder.** Sıra önemli (Pages açılmadan ilk yayın başarısız olur):

```bash
gh repo create Atovski/ATS --public --source . --remote origin --description "Eğitici cam kutu ATS simülatörü"
gh api -X POST repos/Atovski/ATS/pages -f build_type=workflow
git push -u origin main
```

Doğrulama: iş akışı yeşil (`gh run watch` arka planda), `curl -s https://atovski.github.io/ATS/` çıktısında "ATS Röntgeni" var.

### Task 2 (Görev 2): Metin çekirdeği (katlama, kelimeler, kök, üç eşleştirici)

**Dosyalar:**
- Oluştur: `src/motor/tipler.ts`, `src/motor/metin/katla.ts`, `src/motor/metin/kok.ts`, `src/motor/metin/eslestir.ts`, `src/motor/metin/hash.ts`, `src/veri/esAnlamlilar.ts`
- Test: `tests/motor/metin.test.ts`

**Arayüzler:**
- Üretir (`tipler.ts`): tasarımın §10'undaki `Etiket`, `Okuyucu`, `Kaynak`, `Alan<T>`, `Sonuc<T>` aynen; ayrıca `interface Aralik { bas: number; son: number }`.
- Üretir: `katla(s: string): string`; `interface Kelime { ham: string; katli: string; bas: number; son: number }`; `kelimelere(metin: string): Kelime[]`; `kokBul(katli: string): string`; `hash(s: string): string` (FNV-1a 32 bit, 8 hane onaltılık).
- Üretir (`eslestir.ts`): `type EslesmeTuru = 'birebir' | 'es-anlamli' | 'ceviri' | 'ek' | 'yanlis' | 'yok'`; `interface EslesmeSonucu { tur: EslesmeTuru; bulunan: string | null; konumlar: Aralik[]; neden: string }`; `altDizgiBul(metin: string, terim: string): Aralik[]`; `birebirBul(kelimeler: Kelime[], terim: string): Aralik[]`; `akilliBul(kelimeler: Kelime[], terim: string): EslesmeSonucu | null`; `eslestir(metin: string, terim: string, kelimeler?: Kelime[]): EslesmeSonucu`.
- Üretir (`esAnlamlilar.ts`): `interface EsAnlamGrubu { id: string; tr: string[]; en: string[] }`; `ES_ANLAM_GRUPLARI: EsAnlamGrubu[]`; `esAnlamGrubu(terim: string): EsAnlamGrubu | undefined`.

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
test('katla', () => {
  expect(katla('MÜŞTERİ Hizmetleri İSTANBUL ılık Çağrı âdet')).toBe('musteri hizmetleri istanbul ilik cagri adet');
  expect(katla('İ')).toHaveLength(1);
  expect(katla('oﬃce')).toBe('oﬃce'); // bitişik harfi sadece akıllı okuyucu açar
});
test('kelimelere: konum, kesme isareti, nokta', () => {
  const k = kelimelere("Excel'de uzman, node.js ve C++; Excellence.");
  expect(k.map(x => x.katli)).toEqual(['excel', 'uzman', 'node.js', 've', 'c++', 'excellence']);
  expect(k[0]).toMatchObject({ ham: 'Excel', bas: 0, son: 5 });
});
test('kokBul', () => {
  expect(kokBul('hizmetlerinde')).toBe('hizmet');
  expect(kokBul('hizmetleri')).toBe('hizmet');
  expect(kokBul('musterilerin')).toBe(kokBul('musteri'));
  expect(kokBul('excel')).toBe('excel');
  expect(kokBul('excellence')).not.toBe('excel');
  expect(kokBul('customers')).toBe(kokBul('customer'));
  expect(kokBul('process')).toBe('process');
});
test('eslestir dort grup ve alt turler', () => {
  expect(eslestir('Advanced Excel skills', 'excel').tur).toBe('birebir');
  expect(eslestir('Excellence in service', 'Excel').tur).toBe('yanlis');
  expect(eslestir('5 yıl müşteri hizmetlerinde çalıştım', 'müşteri hizmetleri').tur).toBe('ek');
  expect(eslestir('customer support specialist', 'customer service').tur).toBe('es-anlamli');
  expect(eslestir('çağrı merkezi deneyimi', 'call center').tur).toBe('ceviri');
  expect(eslestir('Satış', 'Zendesk').tur).toBe('yok');
  expect(eslestir('Advanced Excel skills', 'excel').konumlar).toEqual([{ bas: 9, son: 14 }]);
});
test('tasarimdaki es anlam gruplari var', () => {
  for (const t of ['customer support', 'contact center', 'ekip lideri', 'customer relationship management'])
    expect(esAnlamGrubu(t)).toBeDefined();
});
test('hash kararli', () => { expect(hash('a')).toBe(hash('a')); expect(hash('a')).not.toBe(hash('b')); expect(hash('a')).toHaveLength(8); });
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.** `npx vitest run tests/motor/metin.test.ts` → modüller yok.

- [ ] **Adım 3: Uygula.** Kurallar (tasarım §7):
  - `katla`: önce İ, I, ı → i; sonra küçük harf; ş→s, ğ→g, ü→u, ö→o, ç→c, â→a, î→i, û→u; birleşik nokta (U+0307) silinir. Karakter karakter eşlenir, böylece konumlar korunur. Bitişik harfler açılmaz.
  - `kelimelere`: orijinal metinde `/[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*[+#]*/gu`; kesme işaretinden (`'`, `’`, `ʼ`) hemen sonra boşluksuz gelen parça ek sayılıp atlanır; `-` ve `/` ayırıcıdır.
  - `kokBul`: önce İngilizce çoğul (uzunluk ≥ 4, `s` ile biten, `ss/us/is` ile bitmeyen → `s` silinir); sonra en çok 3 tur: kelime 5 harften uzunken, kök en az 4 harf kalacak şekilde listedeki en uzun eki sil: `larinda lerinde larini lerini larina lerine lardan lerden larin lerin lari leri lar ler ndaki ndeki daki deki taki teki nda nde dan den tan ten nin nun yla yle da de ta te in un si su ya ye yi yu i u a e`.
  - `birebirBul`: terimin katlanmış kelime dizisi metindeki kelime dizisinde ardışık olarak aranır.
  - `akilliBul`: terim + eş anlam grubundaki her ifade, iki tarafın `kokBul`'dan geçmiş kelime dizileriyle aranır. Bulunan ifade terimin kendisiyse `ek`, aynı dildeyse `es-anlamli`, öbür dildeyse `ceviri`.
  - `eslestir` önceliği: birebir → akıllı → alt dizgi bulduysa `yanlis` → `yok`. Her sonucun `neden`i Türkçe tek cümle (ör. "‘Excel’ sadece ‘Excellence’ kelimesinin içinde geçiyor; eski tip arama bunu eşleşme sanar.").
  - `ES_ANLAM_GRUPLARI`: tasarımdaki dört grup + müşteri hizmetleri, süpervizör, pazarlama, satış, teknik destek alanlarından yaklaşık 40 grup (müşteri deneyimi/CX, şikayet yönetimi, canlı destek, yardım masası, ekip yönetimi, sosyal medya, dijital pazarlama, SEO, Google Ads, Meta Ads, KPI, CSAT, NPS, MS Office, Excel, raporlama, satış, e-ticaret, İngilizce/English, Türkçe/Turkish, Almanca/German vb.). "Eğitim" gibi çok anlamlı kelimeler gruplara girmez.

- [ ] **Adım 4: Testlerin geçtiğini gör.** `npx vitest run tests/motor/metin.test.ts` → hepsi geçer.

- [ ] **Adım 5: Commit.** `git add src/motor src/veri tests && git commit -m "feat(motor): katlama, kök ve üç eşleştirici"`

### Task 3 (Görev 3): Örnek CV üretici ve PDF metin öğeleri

**Dosyalar:**
- Oluştur: `ornekler/ornekCv.ts`, `scripts/ornekleri-uret.ts`, `src/motor/pdf/cikar.ts`, `tests/yardimci.ts`
- Değiştir: `src/motor/tipler.ts` (PDF tipleri), `package.json` (`ornekler`, `predev`, `prebuild` betikleri)
- Test: `tests/motor/pdf-cikar.test.ts`

**Arayüzler:**
- Üretir (`ornekCv.ts`): `type CvDuzeni = 'tek-sutun' | 'iki-sutun' | 'canva-benzeri'`; `ORNEK_CV` (içerik nesnesi); `cvPdfUret(duzen: CvDuzeni, fontlar: { normal: Uint8Array; kalin: Uint8Array }): Promise<Uint8Array>`; `bosPdfUret(): Promise<Uint8Array>` (metinsiz, sadece bir dikdörtgen).
- Üretir (`tipler.ts`): `interface MetinOgesi { id: number; metin: string; x: number; y: number; genislik: number; yukseklik: number; punto: number; font: string; sayfa: number }` (`id` = dosya sırası); `interface PdfSayfasi { no: number; genislik: number; yukseklik: number; ogeler: MetinOgesi[] }`; `interface PdfBelgesi { sayfalar: PdfSayfasi[] }`.
- Üretir (`cikar.ts`): `pdfOgeleriniCikar(veri: Uint8Array, pdfjs: PdfjsKutuphanesi): Promise<PdfBelgesi>`; `class CvOkumaHatasi extends Error { constructor(kod: 'bos-dosya' | 'bozuk' | 'parolali' | 'desteklenmiyor', ayrinti?: string) }` (`kod` alanı herkese açık). `PdfjsKutuphanesi` yalnız kullanılan `getDocument` imzasını tarif eden yapısal tip; tarayıcı tam paketi, testler `legacy` derlemesini verir.
- Üretir (`tests/yardimci.ts`): `pdfjs` (legacy), `fontlar` (`node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf` ve `-Bold.ttf`), `BUGUN = new Date('2026-11-27T12:00:00Z')`, `ornekBelge(duzen): Promise<PdfBelgesi>`.

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
test('tek sutun: ilk oge isim', async () => {
  const b = await ornekBelge('tek-sutun');
  expect(b.sayfalar).toHaveLength(1);
  expect(b.sayfalar[0].ogeler[0]).toMatchObject({ metin: 'DENİZ ÖRNEK', id: 0 });
  expect(b.sayfalar[0].ogeler[0].punto).toBeCloseTo(22, 0);
});
test('canva benzeri: dosya sirasi asagidan yukari', async () => {
  const o = (await ornekBelge('canva-benzeri')).sayfalar[0].ogeler;
  expect(o[0].metin).toBe('SKILLS');
  expect(o.at(-1)!.metin).toBe('DENİZ ÖRNEK');
});
test('gecersiz baytta CvOkumaHatasi', async () => {
  await expect(pdfOgeleriniCikar(new Uint8Array([1, 2, 3]), pdfjs)).rejects.toMatchObject({ kod: 'bozuk' });
  await expect(pdfOgeleriniCikar(new Uint8Array(), pdfjs)).rejects.toMatchObject({ kod: 'bos-dosya' });
});
test('metinsiz PDF bos oge listesi verir', async () => {
  expect((await pdfOgeleriniCikar(await bosPdfUret(), pdfjs)).sayfalar[0].ogeler).toEqual([]);
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: `ORNEK_CV` ve `cvPdfUret`'i yaz.** A4 (595×842), Liberation Sans gömülü (Türkçe karakterler için fontkit). İçerik (hayali, İngilizce CV):
  - İsim `DENİZ ÖRNEK` (22 pt kalın), başlık satırı `Customer Service Specialist`, iletişim `deniz.ornek@example.com · +90 555 000 00 00 · İstanbul, Türkiye · linkedin.com/in/deniz-ornek-000`.
  - SUMMARY: "Customer service specialist with 6 years of experience in call center and live chat support. Calm under pressure, focused on first-contact resolution."
  - EXPERIENCE: `Customer Support Specialist` · `Örnek Çağrı Merkezi A.Ş.` · `Mar 2022 – Feb 2026` · maddeler "Handled 60+ customer requests per day via phone, e-mail and live chat.", "Tracked tickets in Zendesk and Salesforce CRM.", "Kept CSAT above 92% for six consecutive months."; `Call Center Agent` · `Hayali Telekom A.Ş.` · `Sep 2019 – Jan 2022` · "Resolved billing and technical issues for mobile customers.", "Trained 5 new agents on call scripts and quality standards."
  - EDUCATION: `Örnek Üniversitesi` · `Bachelor's Degree, Business Administration` · `2015 – 2019`.
  - LANGUAGES: `Turkish — Native`, `English — Professional Working Proficiency`. SKILLS (görsel olarak en altta): `Customer Service, Complaint Handling, Zendesk, Salesforce CRM, MS Excel, Live Chat, Problem Solving, Communication`, `Driving License: B`.
  - **tek-sutun:** sol kenar 50; iş satırında unvan solda, tarih sağa yaslı ve aynı taban çizgisinde; dosya sırası = görünüş sırası.
  - **iki-sutun:** isim üstte tam genişlik; sol kenar çubuğu x 40–200 (9,5 pt, satır aralığı 14: CONTACT, SKILLS, LANGUAGES), ana sütun x 230–555 (10 pt, satır aralığı 15,5: SUMMARY, EXPERIENCE, EDUCATION). İki sütunun ilk başlıkları (CONTACT, SUMMARY) aynı taban çizgisinde; sonrası farklı aralık yüzünden kayar. Dosya sırası: isim, kenar çubuğu, ana sütun.
  - **canva-benzeri:** görünüş tek-sutun ile aynı; dosya sırası önce bütün bölüm başlıkları aşağıdan yukarı, sonra içerik aşağıdan yukarı, en son isim. Her iş satırında tarih unvandan önce çizilir (aynı taban çizgisinde geri sıçrama → basit okuyucuda yapışma).

- [ ] **Adım 4: `pdfOgeleriniCikar`'ı yaz.** `getDocument({ data, isEvalSupported: false })`; her sayfada `getTextContent({ disableNormalization: true, includeMarkedContent: false })`; `str.trim() === ''` olan öğeler atlanır; `x = transform[4]`, `y = transform[5]`, `punto = Math.hypot(transform[2], transform[3])`. Hata eşlemesi: 0 bayt → `bos-dosya`; `PasswordException` → `parolali`; diğer pdf.js hataları → `bozuk`.

- [ ] **Adım 5: Testlerin geçtiğini gör.**

- [ ] **Adım 6: Üretim betiği.** `scripts/ornekleri-uret.ts` üç düzeni `public/ornekler/<düzen>.pdf` olarak yazar; `package.json`'a `"ornekler": "tsx scripts/ornekleri-uret.ts"`, `"predev"` ve `"prebuild"` olarak `npm run ornekler`. Doğrulama: `npm run ornekler && ls public/ornekler` → üç PDF.

- [ ] **Adım 7: Commit.** `git status` (public/ornekler/*.pdf görünmemeli), `npm run gizlilik`, `git commit -m "feat(motor): örnek CV üretici ve PDF metin öğeleri"`.

### Task 4 (Görev 4): Üç okuyucu ve okuma uyarıları

**Dosyalar:**
- Oluştur: `src/motor/pdf/okuyucular.ts`, `src/motor/pdf/uyarilar.ts`, `src/veri/desenler.ts`, `src/veri/metinler.ts`
- Değiştir: `src/motor/tipler.ts`, `tests/yardimci.ts` (sentetik belge kurucuları)
- Test: `tests/motor/okuyucular.test.ts`, `tests/motor/uyarilar.test.ts`

**Arayüzler:**
- Tüketir: `PdfBelgesi`, `MetinOgesi` (Görev 3); `katla` (Görev 2).
- Üretir (`tipler.ts`): `interface OkunanSatir { no: number; metin: string; sayfa: number; kutu?: { x: number; y: number; genislik: number; yukseklik: number }; ogeIdleri: number[]; punto?: number }` (`no` 1'den başlayan okuma sırası; DOCX satırlarında `kutu` yok); `interface OkumaSonucu { okuyucu: Okuyucu; satirlar: OkunanSatir[]; metin: string; sayfaSayisi: number; sutunluSayfalar: number[] }`; `type UyariKodu = 'metin-katmani-yok' | 'okuma-sirasi' | 'yapisik-kelime' | 'etiket-kopuk' | 'iletisim-eksik' | 'bozuk-karakter' | 'iki-sutun' | 'tekrar-eden-ust-alt' | 'uzun-cv' | 'docx-kayip'`; `interface Uyari { kod: UyariKodu; onem: 'kritik' | 'uyari' | 'bilgi'; baslik: string; ne: string; neden: string; oneri: string; okuyucu?: Okuyucu; ornekler: string[] }`.
- Üretir: `basitOku(b: PdfBelgesi): OkumaSonucu`, `satirOku(b: PdfBelgesi): OkumaSonucu`, `akilliOku(b: PdfBelgesi): OkumaSonucu`, `okumaUyarilari(b: PdfBelgesi | null, okumalar: { basit: OkumaSonucu; satir?: OkumaSonucu; akilli: OkumaSonucu }): Uyari[]`.
- Üretir (`desenler.ts`): `EPOSTA`, `TELEFON`, `LINKEDIN_URL` düzenli ifadeleri (Görev 6 da kullanır). (`metinler.ts`): `UYARI_METINLERI: Record<UyariKodu, { baslik: string; neden: string; oneri: string }>`.
- Üretir (`tests/yardimci.ts`): `oge(metin, x, y, punto = 10, sayfa = 1): MetinOgesi` (genişlik ≈ harf sayısı × punto × 0,5) ve `belge(ogeler: MetinOgesi[], sayfaSayisi = 1): PdfBelgesi`.

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
test('tek sutun: uc okuyucu ayni metni verir', async () => {
  const b = await ornekBelge('tek-sutun');
  expect(basitOku(b).satirlar[0].metin).toBe('DENİZ ÖRNEK');
  expect(basitOku(b).metin).toBe(akilliOku(b).metin);
  expect(satirOku(b).metin).toBe(akilliOku(b).metin);
  expect(akilliOku(b).satirlar.some(s => s.metin.includes('Customer Support Specialist') && s.metin.includes('Mar 2022 – Feb 2026'))).toBe(true);
});
test('canva benzeri: basit asagidan yukari okur ve yapistirir', async () => {
  const b = await ornekBelge('canva-benzeri');
  const okumalar = { basit: basitOku(b), satir: satirOku(b), akilli: akilliOku(b) };
  expect(okumalar.basit.satirlar[0].metin).toBe('SKILLS');
  expect(okumalar.basit.metin).toContain('Feb 2026Customer Support Specialist');
  expect(okumalar.akilli.satirlar[0].metin).toBe('DENİZ ÖRNEK');
  const kodlar = okumaUyarilari(b, okumalar).filter(u => u.okuyucu === 'basit').map(u => u.kod);
  expect(kodlar).toEqual(expect.arrayContaining(['okuma-sirasi', 'yapisik-kelime']));
  expect(okumaUyarilari(b, okumalar).filter(u => u.okuyucu === 'akilli').map(u => u.kod)).not.toContain('okuma-sirasi');
});
test('iki sutun: satir okuyucu karistirir, akilli ayirir', async () => {
  const b = await ornekBelge('iki-sutun');
  expect(satirOku(b).satirlar.some(s => s.metin.includes('CONTACT') && s.metin.includes('SUMMARY'))).toBe(true);
  const a = akilliOku(b);
  expect(a.satirlar.some(s => s.metin.includes('CONTACT') && s.metin.includes('SUMMARY'))).toBe(false);
  const m = a.satirlar.map(s => s.metin);
  expect(m.indexOf('LANGUAGES')).toBeLessThan(m.indexOf('EXPERIENCE'));
  expect(a.sutunluSayfalar).toEqual([1]);
});
test('bitisik harf yalniz akilli okuyucuda acilir', () => {
  const b = belge([oge('oﬃce', 50, 700)]);
  expect(basitOku(b).metin).toBe('oﬃce');
  expect(akilliOku(b).metin).toBe('office');
});
test('uyarilar: metin yok, etiket kopuk, bozuk karakter, uzun cv', () => {
  const kod = (b: PdfBelgesi) => okumaUyarilari(b, { basit: basitOku(b), satir: satirOku(b), akilli: akilliOku(b) }).map(u => u.kod);
  expect(kod(belge([]))).toContain('metin-katmani-yok');
  expect(kod(belge([oge('LinkedIn:', 50, 700), oge('Skills', 50, 680), oge('linkedin.com/in/x', 50, 300)]))).toContain('etiket-kopuk');
  expect(kod(belge([oge('Customer  service and more text here', 50, 700)]))).toContain('bozuk-karakter');
  expect(kod(belge([oge('a', 50, 700, 10, 1), oge('b', 50, 700, 10, 2), oge('c', 50, 700, 10, 3)], 3))).toContain('uzun-cv');
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Okuyucuları yaz.** Ortak kurallar: aynı satır = taban çizgisi farkı ≤ 0,5 × büyük punto; satır içinde boşluk = `x − (öncekiX + öncekiGenişlik)`; boşluk > 0,25 × punto ise araya bir boşluk, değilse hiçbir şey (geri sıçrama dahil, yapışma buradan doğar). Sayfalar `\n` ile birleşir.
  - **basit:** öğeler dosya sırasıyla; taban çizgisi değişince yeni satır; x sırasına bakılmaz.
  - **satır:** öğeler y azalan, sonra x artan; aynı taban çizgisindekiler tek satır.
  - **akıllı:** özyinelemeli XY kesme. (1) Bölgede hiçbir öğenin kesmediği, genişliği ≥ max(15, 1,2 × medyan punto) olan dikey boşluk varsa, iki tarafta en az 2'şer satır varsa ve küçük taraftaki satırların < %60'ı öbür tarafla aynı taban çizgisindeyse sola ve sağa böl (aynı hizadaysa tablo/satır sayılır, bölünmez). (2) Yoksa en geniş yatay boş bant ≥ 0,6 × medyan punto ise oradan üst/alt böl. (3) Yoksa yaprak: satır okuyucu gibi. Sayfa yüksekliğinin ≥ %50'sini kapsayan bir dikey bölme yapılan sayfa `sutunluSayfalar`'a girer. U+FB00–FB06 bitişik harfleri NFKC ile açılır.

- [ ] **Adım 4: Uyarıları yaz.** Her uyarının metni `UYARI_METINLERI`'nden, örnekleri en fazla 3.
  - `metin-katmani-yok` (kritik): bütün sayfalarda boşluk dışı karakter < 30.
  - `okuma-sirasi` (uyarı, okuyucu başına): aynı sayfadaki ardışık satırlarda yukarı sıçrama oranı > 0,25.
  - `yapisik-kelime` (uyarı, okuyucu başına): `\d{4}[A-ZÇĞİÖŞÜ][a-zçğıöşü]+`, `\d{4}[A-ZÇĞİÖŞÜ]{2,}`, `[a-zçğıöşü]{3,}(?:19|20)\d{2}\b`, `[A-ZÇĞİÖŞÜ]{3,}(?=[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,})`.
  - `etiket-kopuk` (uyarı, okuyucu başına): `LinkedIn|E-?mail|E-?posta|Phone|Telefon|Tel|Mobile|Cep|Address|Adres|Website` + `:` ile biten satırdan sonraki satırda değer deseni yok.
  - `iletisim-eksik` (uyarı): akıllının bulduğu e-posta/telefonu basit bulamıyor ya da farklı buluyor.
  - `bozuk-karakter` (uyarı, okuyucu başına; akıllı hariç bitişik harf): `[-]`, `�`, `[ﬀ-ﬆ]`.
  - `iki-sutun` (bilgi), `tekrar-eden-ust-alt` (bilgi: ≥ 2 sayfanın üst ya da alt %8'inde aynı katlanmış satır), `uzun-cv` (bilgi: > 2 sayfa).

- [ ] **Adım 5: Testlerin geçtiğini gör.** `npx vitest run tests/motor/okuyucular.test.ts tests/motor/uyarilar.test.ts`

- [ ] **Adım 6: Commit.** `git commit -m "feat(motor): üç okuyucu ve metin katmanı uyarıları"`

### Task 5 (Görev 5): DOCX okuma ve tek giriş noktası

**Dosyalar:**
- Oluştur: `src/motor/docx/oku.ts`, `src/motor/cvOku.ts`, `ornekler/ornekDocx.ts`
- Değiştir: `src/motor/tipler.ts`
- Test: `tests/motor/docx.test.ts`

**Arayüzler:**
- Tüketir: `OkumaSonucu`, `Uyari`, `okumaUyarilari`, üç okuyucu, `pdfOgeleriniCikar`, `CvOkumaHatasi`.
- Üretir: `docxOku(veri: Uint8Array): Promise<{ basit: OkumaSonucu; akilli: OkumaSonucu; kayiplar: string[] }>`; `docxUret(p: { govde: string[]; ustBilgi?: string[] }): Promise<Uint8Array>`; `interface CvOkuma { tur: 'pdf' | 'docx'; belge: PdfBelgesi | null; okumalar: { basit: OkumaSonucu; satir?: OkumaSonucu; akilli: OkumaSonucu }; uyarilar: Uyari[] }`; `cvOku(dosya: { ad: string; veri: Uint8Array }, pdfjs: PdfjsKutuphanesi): Promise<CvOkuma>`.

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
test('ust bilgi yalniz tam okumada', async () => {
  const v = await docxUret({ ustBilgi: ['DENİZ ÖRNEK · deniz.ornek@example.com'], govde: ['SUMMARY', 'Customer service specialist.'] });
  const r = await docxOku(v);
  expect(r.basit.metin).not.toContain('deniz.ornek@example.com');
  expect(r.akilli.metin).toContain('deniz.ornek@example.com');
  expect(r.kayiplar).toEqual(['DENİZ ÖRNEK · deniz.ornek@example.com']);
});
test('cvOku: uzantiya gore yonlendirir', async () => {
  const d = await cvOku({ ad: 'cv.docx', veri: await docxUret({ govde: ['Deniz Örnek'], ustBilgi: ['x@example.com'] }) }, pdfjs);
  expect(d.tur).toBe('docx'); expect(d.okumalar.satir).toBeUndefined();
  expect(d.uyarilar.map(u => u.kod)).toContain('docx-kayip');
  const p = await cvOku({ ad: 'cv.PDF', veri: await cvPdfUret('tek-sutun', fontlar) }, pdfjs);
  expect(p.tur).toBe('pdf'); expect(p.okumalar.satir).toBeDefined();
  await expect(cvOku({ ad: 'cv.txt', veri: new Uint8Array([1]) }, pdfjs)).rejects.toMatchObject({ kod: 'desteklenmiyor' });
  await expect(cvOku({ ad: 'cv.docx', veri: new Uint8Array([1, 2]) }, pdfjs)).rejects.toMatchObject({ kod: 'bozuk' });
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Basit okuma `mammoth.extractRawText({ arrayBuffer })`; tam okuma JSZip ile `word/header*.xml`, `word/document.xml`, `word/footer*.xml` sırasıyla; XML düzenli ifadeyle gezilir (`<w:p>` → satır, `<w:t>` → metin, `<w:tab/>` → boşluk, `<w:br/>` → satır sonu, XML varlıkları çözülür), böylece Node'da DOM gerekmez. Boş satırlar atılır. `kayiplar` = tam okumada olup basitte olmayan satırlar (katlanmış karşılaştırma). `cvOku`: `.pdf` → çıkar + üç okuyucu + `okumaUyarilari`; `.docx` → `docxOku` + `okumaUyarilari(null, …)` + kayıp varsa `docx-kayip` uyarısı; diğer uzantılar `desteklenmiyor`; JSZip hatası `bozuk`. mammoth ve pdf.js arayüzde dinamik `import()` ile yüklenir.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): DOCX iki okuma ve cvOku giriş noktası"`

### Task 6 (Görev 6): CV tarihleri, bölümleri ve alanları

**Dosyalar:**
- Oluştur: `src/motor/cv/tarih.ts`, `src/motor/cv/bolumler.ts`, `src/motor/cv/alanlar.ts`, `src/veri/bolumBasliklari.ts`, `src/veri/aylar.ts`, `src/veri/dilSeviyeleri.ts`, `src/veri/egitim.ts`, `src/veri/sehirler.ts`
- Değiştir: `src/motor/tipler.ts`, `tests/yardimci.ts` (`satirlar(metinler: string[]): OkunanSatir[]`)
- Test: `tests/motor/cv-alanlar.test.ts`

**Arayüzler:**
- Tüketir: `OkunanSatir`, `OkumaSonucu`, `Alan<T>`, `Kaynak`, `katla`, `EPOSTA`/`TELEFON`/`LINKEDIN_URL`.
- Üretir (`tipler.ts`): `interface AyYil { yil: number; ay: number | null }`; `interface TarihAraligi { bas: AyYil; bit: AyYil | 'halen'; ham: string }`; `interface Is { unvan: string; sirket: string | null; tarih: TarihAraligi | null; maddeler: string[]; satirlar: number[] }`; `type EgitimDerecesi = 'lise' | 'on-lisans' | 'lisans' | 'yuksek-lisans' | 'doktora'`; `interface Egitim { okul: string | null; derece: EgitimDerecesi | null; bolum: string | null; tarih: TarihAraligi | null; devamEdiyor: boolean; ham: string }`; `type CefrSeviye = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'`; `interface DilBilgisi { dil: string; seviye: CefrSeviye | null; ham: string; belirsiz: boolean; eslemeNotu: string }` (`dil` katlanmış Türkçe ad: `ingilizce`, `turkce`…); `type AskerlikDurumu = 'tamamlandi' | 'muaf' | 'tecilli' | 'yapilmadi' | 'gecerli-degil'`; `type BolumTuru = 'ozet' | 'deneyim' | 'egitim' | 'beceriler' | 'diller' | 'sertifikalar' | 'projeler' | 'basarilar' | 'gonulluluk' | 'referanslar' | 'iletisim' | 'kisisel' | 'ilgi-alanlari'`; `interface Bolum { tur: BolumTuru | 'baslangic'; baslik: string | null; satirlar: OkunanSatir[] }`.
- Üretir: `tarihAraligiBul(metin: string): { aralik: TarihAraligi; konum: Aralik } | null`; `baslikTuru(satir: string): BolumTuru | null`; `bolumlereAyir(satirlar: OkunanSatir[]): Bolum[]`; `seviyeEsle(ifade: string): { seviye: CefrSeviye | null; belirsiz: boolean; not: string }`; `dereceBul(metin: string): EgitimDerecesi | null`; ve `alanlar.ts`'te `isimBul`, `iletisimBul`, `ozetBul`, `isleriCikar`, `egitimCikar`, `becerileriCikar`, `dilleriCikar`, `ehliyetBul`, `askerlikBul` (hepsi `(okuma: OkumaSonucu, bolumler: Bolum[])` alır; tekil alanlar `Alan<T>`, listeler dizi döner).

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
test('tarih bicimleri', () => {
  const t = (s: string) => tarihAraligiBul(s)?.aralik;
  expect(t('Aug 2020 - Dec 2021')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: { yil: 2021, ay: 12 } });
  expect(t('08/2020 – 12/2021')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: { yil: 2021, ay: 12 } });
  expect(t('2020 - 2021')).toMatchObject({ bas: { yil: 2020, ay: null }, bit: { yil: 2021, ay: null } });
  expect(t('Ağustos 2020 - Aralık 2021')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: { yil: 2021, ay: 12 } });
  expect(t('Ağu 2020 ile Halen')).toMatchObject({ bas: { yil: 2020, ay: 8 }, bit: 'halen' });
  expect(t('March 2019 to Present')).toMatchObject({ bit: 'halen' });
  expect(t('Mar 2022 – Feb 2026Customer Support')).toMatchObject({ bit: { yil: 2026, ay: 2 } });
  expect(t('Customer Support Specialist')).toBeUndefined();
});
test('bolum basliklari', () => {
  expect(baslikTuru('WORK EXPERIENCE')).toBe('deneyim');
  expect(baslikTuru('İş Deneyimi')).toBe('deneyim');
  expect(baslikTuru('Yetkinlikler')).toBe('beceriler');
  expect(baslikTuru('Experience in customer service and sales')).toBeNull();
});
test('art arda basliklar bolumleri bosaltir', () => {
  const b = bolumlereAyir(satirlar(['SKILLS', 'EXPERIENCE', 'SUMMARY', 'Zendesk', 'Customer Support Specialist']));
  expect(b.find(x => x.tur === 'deneyim')!.satirlar).toHaveLength(0);
  expect(b.find(x => x.tur === 'ozet')!.satirlar).toHaveLength(2);
});
test('isleri cikar: ayni satir, ayri satir, yapisik', () => {
  const kayit = (m: string[]) => { const o = okuma(m); return isleriCikar(o, bolumlereAyir(o.satirlar)); };
  expect(kayit(['EXPERIENCE', 'Team Lead | Örnek A.Ş.   Jan 2020 - Present', '• Led 6 agents'])[0])
    .toMatchObject({ unvan: 'Team Lead', sirket: 'Örnek A.Ş.', maddeler: ['Led 6 agents'] });
  expect(kayit(['EXPERIENCE', 'Call Center Agent', 'Hayali Telekom A.Ş.', 'Sep 2019 – Jan 2022'])[0])
    .toMatchObject({ unvan: 'Call Center Agent', sirket: 'Hayali Telekom A.Ş.' });
  expect(kayit(['EXPERIENCE', 'Mar 2022 – Feb 2026Customer Support Specialist'])[0].unvan).toBe('Customer Support Specialist');
});
test('dil seviyesi eslemesi', () => {
  expect(seviyeEsle('Professional Working Proficiency')).toMatchObject({ seviye: 'B2', belirsiz: false });
  expect(seviyeEsle('Professional Proficiency')).toMatchObject({ seviye: 'B2', belirsiz: true });
  expect(seviyeEsle('Full Professional Proficiency').seviye).toBe('C1');
  expect(seviyeEsle('ileri seviye').seviye).toBe('C1');
  expect(seviyeEsle('iyi derecede').seviye).toBe('B2');
  expect(seviyeEsle('Native').seviye).toBe('C2');
  expect(seviyeEsle('B1').seviye).toBe('B1');
});
test('ehliyet, askerlik, derece', () => {
  expect(ehliyetBul(okuma(['Driving License: B']), []).deger).toEqual({ sinif: 'B' });
  expect(ehliyetBul(okuma(['B sınıfı ehliyet']), []).deger).toEqual({ sinif: 'B' });
  expect(askerlikBul(okuma(['Askerlik: Tecilli (2027)']), []).deger).toBe('tecilli');
  expect(askerlikBul(okuma(['Military service: completed']), []).deger).toBe('tamamlandi');
  expect(dereceBul("Bachelor's Degree, Business Administration")).toBe('lisans');
  expect(dereceBul('Yüksek Lisans, İşletme')).toBe('yuksek-lisans');
  expect(dereceBul('Meslek Yüksekokulu, Önlisans')).toBe('on-lisans');
});
```

(`okuma(metinler, okuyucu = 'akilli'): OkumaSonucu` da `tests/yardimci.ts`'e eklenir.)

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Kurallar (tasarım §6.2):
  - Tarih: ay adları ve kısaltmaları TR/EN (`aylar.ts`), `MM/YYYY`, yalnız yıl; tireler `- – —`, bağlaçlar `to`, `ile`; devam ifadeleri Present, Current, Now, Halen, Hâlâ, Devam ediyor, Günümüz, Şu an. Yıl 1950–2099; desen yıldan sonra `\b` değil `(?!\d)` ile biter (yapışık "2026Customer" bulunsun diye).
  - Başlık: katlanmış satır sözlükte (tasarımdaki TR+EN liste), en fazla 4 kelime; sondaki `:` yok sayılır. Başlıktan sonraki satırlar o bölüme; ilk başlıktan öncekiler `baslangic`.
  - İsim: basit okuyucuda "ilk boş olmayan satır (basit okuyucu)"; satır/akıllıda "ilk sayfanın üst %25'indeki en büyük puntolu, başlık olmayan satır"; kutusuz (DOCX) okumada "başlık olmayan, e-posta ve rakam içermeyen ilk satır". Kural metni `kaynak.kural`'a aynen yazılır.
  - İletişim: e-posta, telefon, LinkedIn adresi bütün metinde; şehir `sehirler.ts`'teki 81 il + yaygın yurt dışı şehirlerden, `baslangic`/`iletisim` bölümlerinde ilk geçen.
  - İşler (`deneyim` bölümünde): tarih aralığı içeren her satır bir iş çapasıdır. Unvan = satırdan tarih çıkarılınca kalan (ayraçlar `| · , –` temizlenir); boşsa (tarih tek başına bir satırdaysa) önceki işin son maddesinden sonra gelen madde olmayan satırlara bakılır: iki satır varsa ilki unvan, ikincisi şirket; tek satır varsa o unvan olur. Unvan ` | `, ` at `, ` – ` ile şirkete bölünebilir; şirket hâlâ yoksa çapadan sonraki madde olmayan satır şirket olur. Madde işaretleri metinden atılır. Madde işaretli (`• - – * ▪ ●`) ya da sonraki çapaya kadar gelen satırlar madde. Bölüm boşsa iş yok (basit okuyucunun bulgusu gizlenmez).
  - Eğitim: okul kelimesi (University, Üniversitesi, College, Lisesi, High School, Fakülte, MYO) ya da derece içeren satır bir giriş başlatır; derece `egitim.ts`'teki kalıplarla (en uzun kalıp önce: "yüksek lisans" "lisans"tan önce).
  - Beceriler: `, ; | • ·` ve satır sonuyla bölünür; ehliyet satırları beceri sayılmaz. Diller: `dilSeviyeleri.ts`'teki dil adları + `seviyeEsle` (tasarım §6.3'teki eşleme; en uzun ifade önce, "very good" "good"dan önce; "Professional Proficiency" tek başına B2 + belirsiz + not "Makine seni B2 sayar; C1 isen CV'ne seviyeyi açıkça yaz.").

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): CV tarihleri, bölümleri ve alanları"`

### Task 7 (Görev 7): Deneyim hesapları ve aday kaydı

**Dosyalar:**
- Oluştur: `src/motor/cv/deneyim.ts`, `src/motor/cv/kayit.ts`
- Değiştir: `src/motor/tipler.ts`
- Test: `tests/motor/deneyim.test.ts`, `tests/motor/kayit.test.ts`

**Arayüzler:**
- Tüketir: Görev 6'nın bütün alan fonksiyonları ve tipleri; `eslestir`.
- Üretir (`tipler.ts`): `interface Bosluk { bas: AyYil; bit: AyYil | 'bugun'; ay: number; uyari: boolean }`; `interface AdayKaydi { okuyucu: Okuyucu; isim: Alan<string>; eposta: Alan<string>; telefon: Alan<string>; sehir: Alan<string>; linkedin: Alan<string>; ozet: Alan<string>; isler: Is[]; egitim: Egitim[]; beceriler: string[]; diller: DilBilgisi[]; ehliyet: Alan<{ sinif: string }>; askerlik: Alan<AskerlikDurumu>; bolumler: Bolum[]; toplamDeneyimAy: number; bosluklar: Bosluk[]; yoneticilik: { ay: number; isler: number[]; ekipBuyuklugu: number | null }; metin: string }`.
- Üretir: `isAySayisi(t: TarihAraligi | null, bugun: Date): number | null`; `toplamDeneyimAy(isler: Is[], bugun: Date): number`; `bosluklar(isler: Is[], bugun: Date): Bosluk[]`; `alanDeneyimi(isler: Is[], anahtarlar: string[], bugun: Date): { ay: number; sayilanIsler: number[] }`; `yoneticilikDeneyimi(isler: Is[], bugun: Date): AdayKaydi['yoneticilik']`; `adayKaydiOlustur(okuma: OkumaSonucu, bugun: Date): AdayKaydi`.

- [ ] **Adım 1: Başarısız testleri yaz** (`is(bas, bit, unvan?, maddeler?)` yardımcısı `'2020-01'` / `'halen'` / `null` alır)

```ts
test('cakisan isler iki kez sayilmaz', () => {
  expect(toplamDeneyimAy([is('2020-01', '2020-12'), is('2020-07', '2021-06')], BUGUN)).toBe(18);
});
test('bosluklar ve son isten bugune', () => {
  expect(bosluklar([is('2019-09', '2022-01'), is('2022-03', '2026-02')], BUGUN))
    .toEqual([expect.objectContaining({ ay: 9, uyari: true, bit: 'bugun' })]);
});
test('sorunlu tarihler', () => {
  const isler = [is(null, null), is('2027-01', '2027-06'), is('2024-05', '2023-01'), is('2020-01', 'halen')];
  expect(toplamDeneyimAy(isler, BUGUN)).toBe(83);
  expect(isAySayisi(isler[1].tarih, BUGUN)).toBeNull();
  expect(isAySayisi(isler[2].tarih, BUGUN)).toBeNull();
});
test('alan deneyimi', () => {
  const r = alanDeneyimi([is('2022-03', '2026-02', 'Customer Support Specialist'), is('2019-09', '2022-01', 'Call Center Agent'), is('2018-01', '2019-06', 'Barista')], ['customer service', 'call center'], BUGUN);
  expect(r).toEqual({ ay: 77, sayilanIsler: [0, 1] });
});
test('yoneticilik: unvan ve ekip kalibi, egitmek sayilmaz', () => {
  const r = yoneticilikDeneyimi([is('2021-01', '2022-12', 'Team Leader'), is('2019-01', '2020-12', 'Agent', ['Managed a team of 8 agents'])], BUGUN);
  expect(r).toMatchObject({ ay: 48, ekipBuyuklugu: 8 });
  expect(yoneticilikDeneyimi([is('2019-01', '2020-12', 'Agent', ['Trained 5 new agents'])], BUGUN).ay).toBe(0);
});
test('ornek CV: akilli kayit dogru', async () => {
  const k = adayKaydiOlustur(akilliOku(await ornekBelge('canva-benzeri')), BUGUN);
  expect(k.isim.deger).toBe('DENİZ ÖRNEK');
  expect(k.eposta.deger).toBe('deniz.ornek@example.com');
  expect(k.sehir.deger).toBe('İstanbul');
  expect(k.isler.map(i => i.unvan)).toEqual(['Customer Support Specialist', 'Call Center Agent']);
  expect(k.isler[0].sirket).toBe('Örnek Çağrı Merkezi A.Ş.');
  expect(k.toplamDeneyimAy).toBe(77);
  expect(k.bosluklar.at(-1)).toMatchObject({ ay: 9, bit: 'bugun' });
  expect(k.egitim[0].derece).toBe('lisans');
  expect(k.diller.find(d => d.dil === 'ingilizce')!.seviye).toBe('B2');
  expect(k.ehliyet.deger).toEqual({ sinif: 'B' });
  expect(k.askerlik.deger).toBeNull();
});
test('ornek CV: basit kayit ismi SKILLS sanir, isleri bulamaz', async () => {
  const k = adayKaydiOlustur(basitOku(await ornekBelge('canva-benzeri')), BUGUN);
  expect(k.isim).toMatchObject({ deger: 'SKILLS', kaynak: { okuyucu: 'basit', kural: 'ilk boş olmayan satır (basit okuyucu)' } });
  expect(k.isler).toEqual([]);
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Ay endeksi = yıl × 12 + ay. Eksik başlangıç ayı Ocak, eksik bitiş ayı Aralık sayılır; bitiş bugünü geçemez; `halen` = bugünün ayı. Başlangıç bitişten sonraysa ya da gelecekteyse süre `null` (listede kalır, toplama girmez). Toplam = aralıkların birleşiminin ay sayısı (iki uç dahil). Boşluk = sonraki başlangıç − önceki bitiş − 1; bugüne kadarki boşluk = bugünün endeksi − son bitiş (yani "sonraki iş gelecek ay başlıyormuş gibi"); > 3 ay listelenir, > 6 ay `uyari`. Alan deneyimi: unvanda ya da maddelerde anahtarlardan biri `eslestir` ile `birebir/ek/es-anlamli/ceviri` bulunan işlerin birleşik süresi. Yöneticilik: katlanmış unvanda `lider|leader|lead|supervisor|supervizor|yonetici|manager|mudur|sorumlu|head of`, ya da maddelerde `(\d+)\s*kisilik (ekip|takim)`, `(managed|led|supervised)( a)? team of (\d+)`, `team of (\d+)`; ekip büyüklüğü en büyük sayı.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): deneyim hesapları ve aday kaydı"`

### Task 8 (Görev 8): İlan üst bilgisi, istatistikler ve açıklama ayıklama

**Dosyalar:**
- Oluştur: `src/motor/ilan/ustBilgi.ts`, `src/veri/linkedinKaliplari.ts`, `src/veri/ornekIlanlar.ts`
- Değiştir: `src/motor/tipler.ts`, `tests/yardimci.ts` (`ilanMetni(id: string): string`, sonraki görevler kullanır)
- Test: `tests/motor/ilan-ust.test.ts`

**Arayüzler:**
- Üretir (`tipler.ts`): `type CalismaModeli = 'ofiste' | 'hibrit' | 'uzaktan'`; `type BasvuruSayisi = { tur: 'kesin'; sayi: number } | { tur: 'fazla'; alt: number } | { tur: 'az'; ust: number } | null`; `interface IlanUstBilgi { unvan: string | null; sirket: string | null; konum: string | null; sehir: string | null; model: CalismaModeli | null; calismaTipi: string | null; kidem: string | null; yasGun: number | null; basvuru: BasvuruSayisi; kolayBasvuru: boolean }`; `interface IlanIstatistik { ad: string; yuzde: number; ham: string }`.
- Üretir: `ustBilgiAyristir(metin: string): { ust: IlanUstBilgi; istatistikler: IlanIstatistik[]; aciklama: string; dil: 'tr' | 'en' }` (`dil` sayfa çerçevesinden değil açıklamadan hesaplanır; karışıksa çoğunluk); `metinDili(metin: string): 'tr' | 'en' | 'karisik'` (TR/EN ortak kelime oranı; Görev 12 de kullanır).
- Üretir (`ornekIlanlar.ts`): `interface OrnekIlan { id: string; ad: string; metin: string }`; `ORNEK_ILANLAR: OrnekIlan[]`, dört hayali ilan:
  1. `musteri-hizmetleri-en`: "Customer Service Specialist" · Örnek Destek Hizmetleri A.Ş. · "Kadıköy, Istanbul, Türkiye · Reposted 3 days ago · Over 100 applicants" · On-site, Full-time, Easy Apply. Requirements: 2+ years customer service experience; Bachelor's degree; fluent English; Zendesk or another CRM is a plus; open to shift work. İstatistikler: %41 lisans, %35 giriş seviyesi.
  2. `takim-lideri-tr`: "Müşteri Hizmetleri Takım Lideri" · Örnek Çağrı Merkezi A.Ş. · "Ataşehir, İstanbul, Türkiye · 1 week ago · 47 applicants" · Hybrid. Aranan Nitelikler: çağrı merkezinde en az 5 yıl deneyim; en az 2 yıl ekip yönetimi tecrübesi; üniversitelerin lisans bölümlerinden mezun; iyi derecede İngilizce; erkek adaylar için askerlik hizmetini tamamlamış veya en az 2 yıl tecilli; vardiyalı çalışmaya uygun; CRM programları tercih sebebidir.
  3. `dijital-pazarlama-en`: "Digital Marketing Specialist" · Hayali Medya Ltd. · "Istanbul, Türkiye · 1 day ago · Be among the first 25 applicants" · Hybrid. 3+ years in digital marketing; hands-on Google Ads, Meta Ads, SEO, Google Analytics; Bachelor's degree in Marketing or related field; English B2.
  4. `satis-tr`: "Satış Temsilcisi", LinkedIn çerçevesi olmayan düz metin: en az 1 yıl satış deneyimi; lise veya ön lisans mezunu; B sınıfı ehliyet sahibi ve aktif araç kullanabilen; İstanbul'da ikamet eden; hafta sonu çalışabilecek.

  Her ilanda "About the job" öncesi ve "About the company" sonrası gerçekçi sayfa çerçevesi bulunur (4. hariç).

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
const ilan = (id: string) => ORNEK_ILANLAR.find(i => i.id === id)!.metin;
test('ingilizce arayuz ust bilgisi', () => {
  const { ust, istatistikler, dil } = ustBilgiAyristir(ilan('musteri-hizmetleri-en'));
  expect(ust).toMatchObject({ unvan: 'Customer Service Specialist', sirket: 'Örnek Destek Hizmetleri A.Ş.', sehir: 'İstanbul', model: 'ofiste', yasGun: 3, basvuru: { tur: 'fazla', alt: 100 }, kolayBasvuru: true });
  expect(istatistikler).toEqual(expect.arrayContaining([expect.objectContaining({ ad: 'lisans', yuzde: 41 }), expect.objectContaining({ ad: 'giris-seviyesi', yuzde: 35 })]));
  expect(dil).toBe('en');
});
test('basvuru sayisi ve ilan yasi bicimleri', () => {
  expect(ustBilgiAyristir(ilan('takim-lideri-tr')).ust).toMatchObject({ basvuru: { tur: 'kesin', sayi: 47 }, yasGun: 7, model: 'hibrit' });
  expect(ustBilgiAyristir(ilan('dijital-pazarlama-en')).ust).toMatchObject({ basvuru: { tur: 'az', ust: 25 }, yasGun: 1 });
  expect(ustBilgiAyristir('X · Istanbul · 2 weeks ago · Over 100 applicants').ust.yasGun).toBe(14);
  expect(ustBilgiAyristir('X · Istanbul · 1 month ago').ust.yasGun).toBe(30);
});
test('duz metin ilan', () => {
  const r = ustBilgiAyristir(ilan('satis-tr'));
  expect(r.ust.basvuru).toBeNull(); expect(r.dil).toBe('tr'); expect(r.aciklama).toContain('B sınıfı ehliyet');
});
test('cerceve gurultusu ayiklanir', () => {
  const g = ilan('musteri-hizmetleri-en') + '\nShow more\nSet alert for similar jobs\nAbout the company\nÖrnek Destek Hizmetleri A.Ş.\n5,000 followers\nSimilar jobs\nCustomer Success Manager\n…';
  const { aciklama } = ustBilgiAyristir(g);
  expect(aciklama).not.toMatch(/Show more|Similar jobs|followers|Promoted by hirer|Easy Apply/);
  expect(aciklama).toContain('2+ years');
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Kalıplar `linkedinKaliplari.ts`'te (İngilizce kesin; Türkçe "N gün önce", "100'den fazla başvuru" deneysel):
  - Üst kart: "About the job" (ya da "İş ilanı hakkında") öncesindeki kısım; `·` içeren satır konum · yaş · başvuru; ondan önceki boş olmayan satırlar unvan (yakın olan) ve şirket. Yaş: `Posted|Reposted`? + `N (minute|hour|day|week|month)s? ago` → gün (saat/dakika 0, hafta 7, ay 30); başvuru: `Over N applicants` → fazla, `N applicants` → kesin, `Be among the first N applicants` → az. Model: On-site/Hybrid/Remote (Ofiste/Hibrit/Uzaktan). Kolay Başvuru: "Easy Apply" satırı. Şehir `sehirler.ts` ile konumdan.
  - İstatistikler: `(\d+)%` ve ardından gelen 1–3 satırdaki etiket: "have a Bachelor's Degree" → `lisans`, "Master's Degree" → `yuksek-lisans`, "Entry level applicants" → `giris-seviyesi`, "Senior level applicants" → `kidemli-seviye`; tanınmayanlar `ham` adıyla.
  - Açıklama: "About the job" sonrasından ilk sonlandırıcıya kadar (`About the company`, `Set alert for similar jobs`, `Similar jobs`, `People also viewed`, `Şirket hakkında`, `Benzer ilanlar`); çerçeve satırları (`Show more`, `Show less`, `Promoted by hirer`, `Actively reviewing applicants`, `Easy Apply`, `Apply`, `Save`, `Try Premium…`, `Meet the hiring team`) atılır. İşaret yoksa (düz metin) bütün metin açıklamadır.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): ilan üst bilgisi, istatistikler ve örnek ilanlar"`

### Task 9 (Görev 9): Şartlar, rol ailesi, anahtar kelimeler ve kullanıcı düzeltmeleri

**Dosyalar:**
- Oluştur: `src/motor/ilan/sartlar.ts`, `src/motor/ilan/kelimeler.ts`, `src/motor/ilan/analiz.ts`, `src/veri/sartKaliplari.ts`, `src/veri/rolAileleri.ts`
- Değiştir: `src/motor/tipler.ts`
- Test: `tests/motor/ilan-sartlar.test.ts`

**Arayüzler:**
- Tüketir: `ustBilgiAyristir`, `ORNEK_ILANLAR` (Görev 8); `eslestir`, `kelimelere`, `hash`, `esAnlamGrubu` (Görev 2); `dereceBul`, `seviyeEsle` (Görev 6).
- Üretir (`rolAileleri.ts`): `type RolAilesi = 'musteri-hizmetleri' | 'supervizor' | 'dijital-pazarlama' | 'satis' | 'operasyon' | 'teknik-destek' | 'diger'`; `ROL_AILELERI: { id: RolAilesi; ad: string; unvanKaliplari: string[]; alanKelimeleri: string[]; beceriler: string[] }[]`; `KISISEL_BECERILER: string[]`.
- Üretir (`tipler.ts`): `type SartGucu = 'olmazsa-olmaz' | 'arti'`; `type Sart = { id: string; guc: SartGucu; kaynakCumle: string; kural: string; kullaniciDuzeltti: boolean } & ({ tur: 'deneyim'; deger: { minYil: number; alan: string | null; alanHam: string | null } } | { tur: 'yoneticilik'; deger: { minYil: number | null } } | { tur: 'egitim'; deger: { derece: EgitimDerecesi } } | { tur: 'dil'; deger: { dil: string; seviye: CefrSeviye; seviyeVarsayildi: boolean } } | { tur: 'askerlik'; deger: { tecilKabul: boolean } } | { tur: 'ehliyet'; deger: { sinif: string } } | { tur: 'konum'; deger: { sehir: string | null } } | { tur: 'calisma-duzeni'; deger: { duzen: 'vardiya' | 'hafta-sonu' } } | { tur: 'beceri' | 'kisisel-beceri'; deger: { terim: string } })` (tasarımdaki `Sart`'ın `deger`i türe göre daraltılmış hali); `interface AnahtarKelime { terim: string; agirlik: 1 | 2; kaynak: 'sozluk' | 'unvan' | 'alan' | 'kullanici'; kaynakCumle: string | null }`; `interface IlanAnalizi { ust: IlanUstBilgi; istatistikler: IlanIstatistik[]; dil: 'tr' | 'en'; aciklama: string; rolAilesi: RolAilesi; alanAilesi: RolAilesi; rolNedeni: string; sartlar: Sart[]; kelimeler: AnahtarKelime[]; sozlukDisi: string[] }`; `interface IlanDuzeltmeleri { silinenSartlar: string[]; eklenenSartlar: Sart[]; degisenSartlar: Record<string, Partial<Pick<Sart, 'guc' | 'deger'>>>; eklenenKelimeler: string[]; silinenKelimeler: string[] }`; `BOS_DUZELTME: IlanDuzeltmeleri`.
- Üretir: `ilanAnalizEt(metin: string): IlanAnalizi`; `duzeltmeleriUygula(a: IlanAnalizi, d: IlanDuzeltmeleri): IlanAnalizi`; `alanAnahtarlari(alan: string | null, aile: RolAilesi): string[]` (Görev 10 kullanır).

- [ ] **Adım 1: Başarısız testleri yaz** (`bul<T extends Sart['tur']>(s: Sart[], tur: T): Extract<Sart, { tur: T }> | undefined` ilk eşleşeni döndürür; `cikar(metin) = ilanAnalizEt(metin).sartlar`)

```ts
const a = (id: string) => ilanAnalizEt(ORNEK_ILANLAR.find(i => i.id === id)!.metin);
test('musteri hizmetleri EN', () => {
  const s = a('musteri-hizmetleri-en').sartlar;
  expect(bul(s, 'deneyim')).toMatchObject({ deger: { minYil: 2, alan: 'customer service' }, guc: 'olmazsa-olmaz' });
  expect(bul(s, 'egitim')).toMatchObject({ deger: { derece: 'lisans' }, guc: 'olmazsa-olmaz' });
  expect(bul(s, 'dil')).toMatchObject({ deger: { dil: 'ingilizce', seviye: 'C1' } });
  expect(bul(s, 'calisma-duzeni')!.deger).toEqual({ duzen: 'vardiya' });
  expect(s.filter(x => x.tur === 'beceri').map(x => [x.deger.terim, x.guc])).toEqual(expect.arrayContaining([['Zendesk', 'arti'], ['CRM', 'arti']]));
});
test('takim lideri TR: yoneticilik, tecil, rol ailesi', () => {
  const r = a('takim-lideri-tr');
  expect(bul(r.sartlar, 'deneyim')).toMatchObject({ deger: { minYil: 5, alan: 'çağrı merkezi' } });
  expect(bul(r.sartlar, 'yoneticilik')).toMatchObject({ deger: { minYil: 2 }, guc: 'olmazsa-olmaz' });
  expect(bul(r.sartlar, 'askerlik')!.deger).toEqual({ tecilKabul: true });
  expect(bul(r.sartlar, 'dil')!.deger).toMatchObject({ seviye: 'B2' });
  expect([r.rolAilesi, r.alanAilesi]).toEqual(['supervizor', 'musteri-hizmetleri']);
});
test('satis TR: en dusuk derece, ehliyet, konum, hafta sonu', () => {
  const s = a('satis-tr').sartlar;
  expect(bul(s, 'egitim')!.deger).toEqual({ derece: 'lise' });
  expect(bul(s, 'ehliyet')!.deger).toEqual({ sinif: 'B' });
  expect(bul(s, 'konum')!.deger).toEqual({ sehir: 'İstanbul' });
  expect(bul(s, 'calisma-duzeni')!.deger).toEqual({ duzen: 'hafta-sonu' });
});
test('aralik alt siniri ve isaret kelimeleri', () => {
  const s = cikar("Requirements:\n3-5 yıl müşteri hizmetleri deneyimi\nBachelor's degree preferred\nMust have Salesforce experience");
  expect(bul(s, 'deneyim')!.deger.minYil).toBe(3);
  expect(bul(s, 'egitim')!.guc).toBe('arti');
  expect(s.find(x => x.tur === 'beceri' && x.deger.terim === 'Salesforce')!.guc).toBe('olmazsa-olmaz');
});
test('sorumluluk bolumundeki cumle sart degildir', () => {
  expect(cikar('Responsibilities:\nManage a team of 10 agents\nRequirements:\n1+ years of experience').filter(x => x.tur === 'yoneticilik')).toHaveLength(0);
});
test('kelimeler: sart cumlesi 2 kat, sozluk disi oneriler', () => {
  const r = ilanAnalizEt('Requirements:\nExperience with Zendesk and Freshdesk.\nResponsibilities:\nAnswer customer emails using our CRM.');
  expect(r.kelimeler.find(k => k.terim === 'Zendesk')!.agirlik).toBe(2);
  expect(r.kelimeler.find(k => k.terim === 'CRM')!.agirlik).toBe(1);
  expect(r.sozlukDisi).toContain('Freshdesk');
});
test('sartsiz ilan', () => {
  const r = ilanAnalizEt('Customer Support Agent\nWe are hiring!');
  expect(r.sartlar.filter(s => s.guc === 'olmazsa-olmaz')).toEqual([]);
  expect(r.kelimeler.map(k => k.kaynak)).toContain('unvan');
});
test('kullanici duzeltmeleri ve kararli kimlik', () => {
  const r = a('musteri-hizmetleri-en'); const e = bul(r.sartlar, 'egitim')!;
  const d = duzeltmeleriUygula(r, { ...BOS_DUZELTME, degisenSartlar: { [e.id]: { guc: 'arti' } }, silinenKelimeler: ['Zendesk'], eklenenKelimeler: ['Freshdesk'] });
  expect(bul(d.sartlar, 'egitim')).toMatchObject({ guc: 'arti', kullaniciDuzeltti: true });
  expect(d.kelimeler.map(k => k.terim)).not.toContain('Zendesk');
  expect(d.kelimeler.find(k => k.terim === 'Freshdesk')!.kaynak).toBe('kullanici');
  expect(a('musteri-hizmetleri-en').sartlar.map(s => s.id)).toEqual(r.sartlar.map(s => s.id));
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Kurallar (tasarım §6.4):
  - **Cümleler:** açıklama satır, madde işareti, `;` ve cümle sonuyla bölünür. Bölüm başlıkları: Requirements, Qualifications, What you'll need, Who you are, Aranan Nitelikler, Genel Nitelikler, Nitelikler → `sart`; Preferred Qualifications, Nice to have, Bonus, Tercih Sebepleri → `sart` + bölüm gücü `arti`; Minimum/Basic Qualifications → `sart` + `olmazsa-olmaz`; Responsibilities, What you'll do, Sorumluluklar, İş Tanımı, Görev Tanımı → `sorumluluk`; What we offer, Benefits, Yan Haklar, Neler Sunuyoruz → `yan-hak`. Şart yalnız `sart` bölümünden çıkar; ilanda hiç `sart` başlığı yoksa `genel` cümleler `sart` sayılır.
  - **Kalıplar** (`sartKaliplari.ts`, TR + EN, tasarımdaki tablo): sayı ya da yazıyla yıl (`one…ten`, `bir…on`), aralıkta alt sınır; deneyim alanı yıl ifadesiyle deneyim kelimesi arasındaki ya da `experience in/with/as` sonrasındaki öbek, bilinen alan kelimesine (bütün ailelerin `alanKelimeleri` + eş anlamlılar) eşlenip sözlükteki biçimiyle yazılır; "relevant/related/similar/ilgili/sektör/benzer" ya da boşsa `alan: null`. Aynı cümlede yönetim kelimesi (team/people management, supervisory, leadership, ekip/takım yönetimi, yöneticilik) yanındaki yıl `yoneticilik` olur. Eğitimde kabul edilen en düşük derece. Dil adı + seviye ifadesi `seviyeEsle` ile; seviye yoksa B1 ve `seviyeVarsayildi: true`. Askerlikte "tecil|tecilli|deferred" geçiyorsa `tecilKabul`. Ehliyet sınıfı yoksa B. Konum şehri cümleden, yoksa üst bilgiden. Bir cümleden tür başına en fazla bir şart.
  - **Güç:** cümle işareti > bölüm gücü > tür varsayılanı. Olmazsa olmaz işaretleri: required, must, minimum, min., at least, essential, mandatory, en az, şart, zorunlu, olmazsa olmaz. Artı: preferred, a plus, nice to have, bonus, ideally, desirable, advantage, tercihen, tercih sebebi, tercih edilir, avantaj, artı. Varsayılan: deneyim, yöneticilik, eğitim, dil, askerlik, ehliyet, konum, çalışma düzeni → olmazsa olmaz; beceri → artı; kişisel beceri her zaman artı. `kural` metni hangi kuralın çalıştığını söyler (ör. "işaret yok; şart bölümündeki eğitim şartı varsayılan olarak olmazsa olmaz").
  - **Kimlik:** `${tur}-${hash(katla(kaynakCumle))}`; çakışırsa `-2`, `-3`.
  - **Rol ailesi:** puan = 3 × unvanda eşleşen `unvanKaliplari` + açıklamada eşleşen alan kelimesi ve beceri (en fazla 10). Unvan süpervizör kalıbına uyuyorsa `rolAilesi = 'supervizor'`, `alanAilesi` süpervizör dışındaki en yüksek puanlı aile (hepsi 0 ise `diger`); değilse ikisi de en yüksek puanlı aile. `alanAnahtarlari(alan, aile)`: alan doluysa alan + eş anlam grubu + alanın ait olduğu ailenin `alanKelimeleri`; boşsa ailenin `alanKelimeleri`.
  - **Kelimeler:** `sart` cümlelerindeki sözlük terimleri ağırlık 2, diğer cümlelerdekiler 1; deneyim alanları ağırlık 2 (`alan`); unvanda eşleşen aile kalıbı ağırlık 2 (`unvan`), hiçbiri eşleşmezse unvanın kendisi; aynı eş anlam grubundan tek terim kalır. Sözlük dışı: sözlükte, durak listesinde, şehir/ay/dil adlarında ve şirket adında olmayan, tamamı büyük harf (2–6 harf) ya da cümle ortasında büyük harfle başlayan kelimeler; sıklığa göre en fazla 10.
  - **Düzeltmeler:** silinenler çıkarılır, değişenler birleştirilir ve `kullaniciDuzeltti: true`, eklenenler `kullaniciDuzeltti: true` ile sona eklenir; kelimelerde eklenenler `kaynak: 'kullanici'`, ağırlık 2.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): şart çıkarma, rol ailesi ve anahtar kelimeler"`

### Task 10 (Görev 10): Aday bilgileri formu modeli

**Dosyalar:**
- Oluştur: `src/motor/bilgiler.ts`
- Değiştir: `src/motor/tipler.ts`, `tests/yardimci.ts` (`ornekKayit(okuyucu = 'akilli')`: canva-benzeri örnekten `AdayKaydi`)
- Test: `tests/motor/bilgiler.test.ts`

**Arayüzler:**
- Tüketir: `AdayKaydi`, `IlanAnalizi`, `Sart`, `alanAnahtarlari`, `alanDeneyimi`, `yoneticilikDeneyimi`, `katla`.
- Üretir (`tipler.ts`): `interface AdayBilgileri { toplamDeneyimYil: number | null; alanDeneyimi: Record<string, { yil: number | null; isSecimi: Record<string, boolean> }>; yoneticilikYil: number | null; ekipBuyuklugu: number | null; egitim: { derece: EgitimDerecesi | null; devamEdiyor: boolean; bolum: string | null }; sehir: string | null; tasinmayaAcik: boolean | null; diller: { dil: string; seviye: CefrSeviye | null }[]; askerlik: AskerlikDurumu | null; ehliyet: { sinif: string | null; aktif: boolean | null }; linkedinBasligi: string | null; vardiya: boolean | null; haftaSonu: boolean | null; basvuruGunu: number | null }`; `type CvBilgileri = AdayBilgileri & { sayilanIsler: Record<string, string[]> }` (alan anahtarı → sayılan iş anahtarları); `interface BilgiFarki { alan: keyof AdayBilgileri; form: string; cv: string; aciklama: string }`.
- Üretir: `alanAnahtari(s: Sart, ilan: IlanAnalizi): string` (= `katla(alan ?? 'aile:' + alanAilesi)`); `isAnahtari(is: Is): string`; `cvdenBilgiler(k: AdayKaydi, ilan: IlanAnalizi, bugun: Date): CvBilgileri`; `etkinBilgiler(cv: CvBilgileri, kullanici: Partial<AdayBilgileri>, k: AdayKaydi, bugun: Date): { bilgiler: AdayBilgileri; farklar: BilgiFarki[] }`.

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
const i = ilanAnalizEt(ORNEK_ILANLAR.find(x => x.id === 'takim-lideri-tr')!.metin);
test('CV den varsayilanlar', async () => {
  const cv = cvdenBilgiler(await ornekKayit(), i, BUGUN);
  expect(cv.toplamDeneyimYil).toBe(6.4);
  const [anahtar] = Object.keys(cv.alanDeneyimi);
  expect(cv.alanDeneyimi[anahtar].yil).toBe(6.4);
  expect(cv.sayilanIsler[anahtar]).toHaveLength(2);
  expect(cv).toMatchObject({ yoneticilikYil: 0, sehir: 'İstanbul', askerlik: null, basvuruGunu: 7, egitim: { derece: 'lisans' } });
  expect(cv.diller).toContainEqual({ dil: 'ingilizce', seviye: 'B2' });
});
test('kullanici girdisi kazanir, fark isaretlenir', async () => {
  const k = await ornekKayit(); const cv = cvdenBilgiler(k, i, BUGUN);
  const r = etkinBilgiler(cv, { egitim: { derece: 'yuksek-lisans', devamEdiyor: false, bolum: null }, askerlik: 'tamamlandi' }, k, BUGUN);
  expect(r.bilgiler.egitim.derece).toBe('yuksek-lisans');
  expect(r.farklar.map(f => f.alan)).toEqual(expect.arrayContaining(['egitim', 'askerlik']));
});
test('is secimi alan deneyimini yeniden hesaplar', async () => {
  const k = await ornekKayit(); const cv = cvdenBilgiler(k, i, BUGUN); const [anahtar] = Object.keys(cv.alanDeneyimi);
  const r = etkinBilgiler(cv, { alanDeneyimi: { [anahtar]: { yil: null, isSecimi: { [isAnahtari(k.isler[1])]: false } } } }, k, BUGUN);
  expect(r.bilgiler.alanDeneyimi[anahtar].yil).toBe(4);
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Yıl = ay / 12, tek ondalığa yuvarlanır. İlandaki her `deneyim` şartı için bir `alanDeneyimi` girdisi (anahtarlar `alanAnahtarlari` ile). En yüksek eğitim derecesi alınır. LinkedIn başlığı CV'de yoksa `null`. `basvuruGunu` = `ilan.ust.yasGun`. `etkinBilgiler`: kullanıcı değeri `null` değilse kazanır; alan deneyiminde kullanıcı `yil` verdiyse o, vermediyse iş seçimine göre (varsayılan: CV'nin saydığı işler) yeniden hesap. CV'den farklı her kullanıcı değeri bir `BilgiFarki` üretir (ör. "Formda lisans dedin ama CV'de derece yazmıyor; şirketin ATS'si bunu doğrulayamaz.").

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): aday bilgileri formu modeli"`

### Task 11 (Görev 11): Kapı 1 (eleme soruları)

**Dosyalar:**
- Oluştur: `src/motor/kapilar/kapi1.ts`
- Değiştir: `src/motor/tipler.ts`, `src/veri/metinler.ts` (soru şablonları, Perde arkası metni)
- Test: `tests/motor/kapi1.test.ts`

**Arayüzler:**
- Tüketir: `IlanAnalizi`, `Sart`, `AdayBilgileri`, `CvBilgileri`, `alanAnahtari`.
- Üretir (`tipler.ts`): `type SoruDurumu = 'gecti' | 'takildi' | 'bilgi-eksik'`; `interface Kapi1Sorusu { sartId: string; tur: Sart['tur']; soru: string; istenen: string; cevap: string; durum: SoruDurumu; yakin: boolean; neden: string; oneri: string; kaynakCumle: string }`; `interface Kapi1Gorunum { durum: 'gecti' | 'elendi' | 'bilgi-eksik'; sorular: Kapi1Sorusu[]; ozet: string }`; `interface Kapi1Sonucu { formGore: Kapi1Gorunum; cvGore: Kapi1Gorunum; uyumsuzluklar: string[]; etiket: 'gercek' }`.
- Üretir: `kapi1(ilan: IlanAnalizi, bilgiler: AdayBilgileri, cv: CvBilgileri): Kapi1Sonucu`.

- [ ] **Adım 1: Başarısız testleri yaz** (`soru(g, tur)` görünümdeki ilk soruyu bulur; `hazirla(ilanId, kullanici = {})` örnek kayıttan `ilan`, `bilgiler`, `cv` döndürür)

```ts
test('takim lideri: yoneticilik takildi, askerlik bilgi eksik', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr');
  const g = kapi1(ilan, bilgiler, cv).formGore;
  expect(g.durum).toBe('elendi');
  expect(soru(g, 'deneyim').durum).toBe('gecti');
  expect(soru(g, 'yoneticilik')).toMatchObject({ durum: 'takildi', soru: 'Kaç yıl ekip yönetimi deneyiminiz var?' });
  expect(soru(g, 'askerlik').durum).toBe('bilgi-eksik');
  expect(soru(g, 'dil').durum).toBe('gecti');
});
test('dil bir seviye alti: takildi ama yakin', async () => {
  const { ilan, bilgiler, cv } = await hazirla('musteri-hizmetleri-en');
  expect(soru(kapi1(ilan, bilgiler, cv).formGore, 'dil')).toMatchObject({ durum: 'takildi', yakin: true });
});
test('tecil kabul edilirse tecilli gecer', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr', { askerlik: 'tecilli' });
  expect(soru(kapi1(ilan, bilgiler, cv).formGore, 'askerlik').durum).toBe('gecti');
});
test('formda gecer, CV de gorunmez: uyumsuzluk', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr', { askerlik: 'tamamlandi' });
  const r = kapi1(ilan, bilgiler, cv);
  expect(soru(r.formGore, 'askerlik').durum).toBe('gecti');
  expect(soru(r.cvGore, 'askerlik').durum).toBe('bilgi-eksik');
  expect(r.uyumsuzluklar.join(' ')).toContain("LinkedIn'de geçersin");
});
test('sart yoksa gecer', async () => {
  const { bilgiler, cv } = await hazirla('musteri-hizmetleri-en');
  const g = kapi1(ilanAnalizEt('Customer Support Agent\nWe are hiring!'), bilgiler, cv).formGore;
  expect(g).toMatchObject({ durum: 'gecti', sorular: [] });
  expect(g.ozet).toContain('olmazsa olmaz şart bulunamadı');
});
test('yakin deneyim', async () => {
  const { ilan, bilgiler, cv } = await hazirla('takim-lideri-tr');
  const d = ilan.sartlar.find(s => s.tur === 'deneyim')!;
  const ilan7 = { ...ilan, sartlar: ilan.sartlar.map(s => s.id === d.id ? { ...d, deger: { ...d.deger, minYil: 7 } } as Sart : s) };
  expect(soru(kapi1(ilan7, bilgiler, cv).formGore, 'deneyim')).toMatchObject({ durum: 'takildi', yakin: true });
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Yalnız `olmazsa-olmaz` şartlar ve tasarım §6.5 tablosundaki türler (beceri ve kişisel beceri Kapı 1'e girmez, Kapı 3'te gösterilir). Soru metinleri ve geçme koşulları tablodaki gibi; cevap yoksa `bilgi-eksik`. Eğitimde "devam ediyor" geçmez (yakın: "mezun olunca geçersin"). Yöneticilikte `minYil: null` ise > 0 yeter. Ehliyette kaynak cümle "aktif" diyorsa `aktif === false` takılır. Konum: aynı şehir (katlanmış) ya da taşınmaya açık; uzaktan ilanda geçer. Yakın: yıllarda cevap ≥ istenenin %80'i; dilde bir seviye altı; eğitimde devam ediyor. Görünüm durumu: takılan varsa `elendi`, yoksa eksik varsa `bilgi-eksik`, yoksa `gecti`. `cvGore` aynı soruları `CvBilgileri` ile cevaplar. Form geçip CV geçmezse uyumsuzluk: "LinkedIn'de geçersin; ama şirketin ATS'si ya da CV'ye bakan İK bunu doğrulayamaz. CV'ne ekle." Takılan ve CV'de de tutmayan şartın önerisi: "Bu ilan şu an sana uygun değil; enerjini şartları tuttuğun ilanlara harca." Hiçbir öneri yanlış cevap vermeyi önermez.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): Kapı 1 eleme soruları"`

### Task 12 (Görev 12): Kapı 3 (kelime raporu, ATS formu, tutarlılık)

**Dosyalar:**
- Oluştur: `src/motor/kapilar/kapi3.ts`
- Değiştir: `src/motor/tipler.ts`
- Test: `tests/motor/kapi3.test.ts`

**Arayüzler:**
- Tüketir: `eslestir`, `kelimelere`, `metinDili`, `baslikTuru`, `IlanAnalizi`, `OkumaSonucu`, `AdayKaydi`, `AdayBilgileri`, `CvBilgileri`, `Kapi1Sonucu`.
- Üretir (`tipler.ts`): `type KelimeGrubu = 'birebir' | 'es-anlamli' | 'yok' | 'yanlis'` (`es-anlamli` grubu `es-anlamli`, `ceviri` ve `ek` türlerini toplar); `interface KelimeSatiri { terim: string; agirlik: 1 | 2; tur: EslesmeTuru; grup: KelimeGrubu; bulunan: string | null; konumlar: Aralik[]; neden: string; olmazsaOlmaz: boolean }`; `interface KelimeRaporu { okuyucu: Okuyucu; satirlar: KelimeSatiri[]; ozet: { toplam: number; birebir: number; esAnlamli: number; agirlikliKapsama: number }; dilFarki: { ilanDili: 'tr' | 'en'; cvDili: 'tr' | 'en' | 'karisik'; birebirSayisi: number; akilliSayisi: number } | null }`; `interface AtsFormAlani { alan: string; basit: string | null; akilli: string | null; sorun: string | null }`; `interface Celiski { alan: string; form: string; cv: string; neden: string }`; `interface Kapi3Sonucu { rapor: KelimeRaporu; atsFormu: AtsFormAlani[]; celiskiler: Celiski[]; gecseydin: boolean; etiket: 'gercek' }`.
- Üretir: `kelimeRaporu(ilan: IlanAnalizi, okuma: OkumaSonucu): KelimeRaporu`; `atsFormu(basit: AdayKaydi, akilli: AdayKaydi): AtsFormAlani[]`; `tutarlilik(bilgiler: AdayBilgileri, cv: CvBilgileri): Celiski[]`; `kapi3(ilan, okuma, kayitlar: { basit: AdayKaydi; akilli: AdayKaydi }, bilgiler, cv, k1: Kapi1Sonucu): Kapi3Sonucu`.

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
test('ornek CV + EN ilan: gruplar ve kapsama', async () => {
  const i = ilanAnalizEt(ilanMetni('musteri-hizmetleri-en'));
  const r = kelimeRaporu(i, akilliOku(await ornekBelge('canva-benzeri')));
  const grup = (g: KelimeGrubu) => r.satirlar.filter(s => s.grup === g).map(s => s.terim);
  expect(grup('birebir')).toEqual(expect.arrayContaining(['customer service', 'Zendesk', 'CRM']));
  expect(r.ozet.agirlikliKapsama).toBeGreaterThan(0.5);
  expect(r.dilFarki).toBeNull();
});
test('yapisik kelime eslesmeyi bozar', () => {
  const i = ilanAnalizEt('Requirements:\nExperience with Zendesk.');
  expect(kelimeRaporu(i, okuma(['Feb 2026Zendesk'])).satirlar.find(s => s.terim === 'Zendesk')!.grup).toBe('yanlis');
  expect(kelimeRaporu(i, okuma(['Feb 2026 Zendesk'])).satirlar.find(s => s.terim === 'Zendesk')!.grup).toBe('birebir');
});
test('TR ilan + EN CV: akilli eslestirici daha cok bulur', async () => {
  const i = ilanAnalizEt(ilanMetni('takim-lideri-tr'));
  const r = kelimeRaporu(i, akilliOku(await ornekBelge('tek-sutun')));
  expect(r.dilFarki).toMatchObject({ ilanDili: 'tr', cvDili: 'en' });
  expect(r.dilFarki!.akilliSayisi).toBeGreaterThan(r.dilFarki!.birebirSayisi);
});
test('ATS formu: basit okuyucu ismi SKILLS yazar', async () => {
  const b = await ornekBelge('canva-benzeri');
  const f = atsFormu(adayKaydiOlustur(basitOku(b), BUGUN), adayKaydiOlustur(akilliOku(b), BUGUN));
  expect(f.find(x => x.alan === 'Ad')).toMatchObject({ basit: 'SKILLS', akilli: 'DENİZ' });
  expect(f.find(x => x.alan === 'Soyad')!.akilli).toBe('ÖRNEK');
  expect(f.find(x => x.alan === 'Ad')!.sorun).toContain('basit okuyucu ilk satırı isim sayıyor');
});
test('tutarlilik: formda derece var, CV de yok', async () => {
  const k = await ornekKayit(); const i = ilanAnalizEt(ilanMetni('takim-lideri-tr'));
  const cv = { ...cvdenBilgiler(k, i, BUGUN), egitim: { derece: null, devamEdiyor: false, bolum: null } };
  const bilgiler = { ...cv, egitim: { derece: 'lisans' as const, devamEdiyor: false, bolum: null } };
  expect(tutarlilik(bilgiler, cv).map(c => c.alan)).toContain('egitim');
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Her ilan kelimesi seçili okumanın metninde `eslestir` ile aranır (metnin kelimeleri bir kez çıkarılır). `olmazsaOlmaz`: aynı terimli olmazsa olmaz beceri şartı var. Ağırlıklı kapsama = bulunanların (birebir + eş anlamlı grubu) ağırlık toplamı / bütün ağırlıklar. `dilFarki` yalnız ilan dili ile `metinDili(okuma.metin)` farklıysa; `birebirSayisi` yalnız birebir, `akilliSayisi` birebir + eş anlamlı grubu. ATS formu alanları: Ad, Soyad (isim son kelimeden bölünür), E-posta, Telefon, Şehir, LinkedIn, her iş için "İş N unvanı / şirketi / başlangıç / bitiş", Okul, Derece, Beceriler (virgülle), Diller. Sorun kuralları: basitte boş → "Basit okuyucu bu alanı bulamadı."; isim bir bölüm başlığıysa → "İsim alanına '<değer>' yazıldı, çünkü basit okuyucu ilk satırı isim sayıyor."; iki okuyucu farklıysa → "İki okuyucu farklı okudu; eski tip ATS'ler basit okuyucunun yazdığını kaydeder." Tutarlılık: derece, toplam deneyim (fark > 0,5 yıl), dil seviyeleri, askerlik, ehliyet. `gecseydin` = Kapı 1 form görünümü `elendi`.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): Kapı 3 kelime raporu, ATS formu ve tutarlılık"`

### Task 13 (Görev 13): Temel rapor ve uçtan uca akış

**Dosyalar:**
- Oluştur: `src/motor/rapor/rapor.ts`, `src/motor/akis.ts`
- Değiştir: `src/motor/tipler.ts`
- Test: `tests/motor/akis.test.ts`

**Arayüzler:**
- Tüketir: önceki bütün motor fonksiyonları.
- Üretir (`tipler.ts`): `type KapiDurumu = 'gecti' | 'elendi' | 'risk' | 'bilgi-eksik' | 'yakinda'`; `interface RaporKapisi { no: 1 | 2 | 3 | 4; ad: string; durum: KapiDurumu; ozet: string; nedenler: { metin: string; etiket: Etiket }[] }`; `interface Rapor { ilanBasligi: string; kapilar: RaporKapisi[]; degistirebileceklerin: { metin: string; etki: string }[]; degistiremeyeceklerin: string[]; okumaUyarilari: Uyari[] }`; `interface Girdiler { cv: CvOkuma | null; ilanMetni: string; kullaniciBilgileri: Partial<AdayBilgileri>; ilanDuzeltmeleri: IlanDuzeltmeleri; seciliOkuyucu: Okuyucu }`; `interface Sonuclar { kayitlar: { basit: AdayKaydi; satir?: AdayKaydi; akilli: AdayKaydi } | null; ilan: IlanAnalizi | null; cvBilgileri: CvBilgileri | null; bilgiler: { bilgiler: AdayBilgileri; farklar: BilgiFarki[] } | null; kapi1: Kapi1Sonucu | null; kapi3: Kapi3Sonucu | null; rapor: Rapor | null }`.
- Üretir: `raporOlustur(p: { ilan: IlanAnalizi; kapi1: Kapi1Sonucu; kapi3: Kapi3Sonucu; uyarilar: Uyari[] }): Rapor`; `akisiCalistir(g: Girdiler, bugun: Date): Sonuclar` (saf, senkron; eksik girdide ilgili alanlar `null`).

- [ ] **Adım 1: Başarısız testleri yaz**

```ts
const girdi = async (ilanId: string): Promise<Girdiler> => ({
  cv: await cvOku({ ad: 'canva-benzeri.pdf', veri: await cvPdfUret('canva-benzeri', fontlar) }, pdfjs),
  ilanMetni: ilanMetni(ilanId), kullaniciBilgileri: {}, ilanDuzeltmeleri: BOS_DUZELTME, seciliOkuyucu: 'akilli',
});
test('ornekle dene: canva CV + musteri hizmetleri EN', async () => {
  const s = akisiCalistir(await girdi('musteri-hizmetleri-en'), BUGUN);
  expect(s.rapor!.kapilar.map(k => [k.no, k.durum])).toEqual([[1, 'elendi'], [2, 'yakinda'], [3, expect.any(String)], [4, 'yakinda']]);
  expect(s.rapor!.kapilar[2].ozet.startsWith('1. kapıyı geçseydin')).toBe(true);
  expect(s.rapor!.degistiremeyeceklerin.join(' ')).toContain('İngilizce');
  expect(s.rapor!.degistirebileceklerin.map(d => d.metin).join(' ')).toContain('vardiya');
  expect(s.rapor!.okumaUyarilari.map(u => u.kod)).toContain('yapisik-kelime');
  expect(s.kapi3!.atsFormu.find(f => f.alan === 'Ad')!.basit).toBe('SKILLS');
});
test('CV yokken ilan yine analiz edilir', () => {
  const s = akisiCalistir({ cv: null, ilanMetni: ilanMetni('satis-tr'), kullaniciBilgileri: {}, ilanDuzeltmeleri: BOS_DUZELTME, seciliOkuyucu: 'akilli' }, BUGUN);
  expect(s.ilan).not.toBeNull(); expect(s.rapor).toBeNull();
});
test('ayni girdiler ayni sonuc', async () => {
  const g = await girdi('takim-lideri-tr');
  expect(JSON.stringify(akisiCalistir(g, BUGUN))).toBe(JSON.stringify(akisiCalistir(g, BUGUN)));
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Uygula.** Akış: okumalar → üç kayıt → ilan analizi + düzeltmeler → `cvdenBilgiler` (akıllı kayıttan) → `etkinBilgiler` → `kapi1` → `kapi3` (seçili okuyucunun okumasıyla) → `raporOlustur`. Rapor kuralları (tasarım §5 ve §6.9):
  - Kapı 1 durumu form görünümünden; nedenler takılan ve eksik sorulardan (`gercek`).
  - Kapı 2 ve 4: `yakinda`, özet "Bu kapı 2. aşamada geliyor."
  - Kapı 3: kapsama < 0,6, kritik okuma uyarısı ya da sorunlu ATS form alanı varsa `risk`, yoksa `gecti`; özet "ilandaki N kelimenin X'i birebir, Y'si eş anlamlısıyla var"; Kapı 1 elendiyse başına "1. kapıyı geçseydin: ".
  - Değiştirebileceklerin: eksik kelimeler (ağırlığa göre en fazla 5: "Yaptıysan CV'ne bu kelimelerle yaz: …"), CV görünümünde eksik kalan bilgiler ("CV'ne ekle: …"), cevaplanmamış form soruları ("Formda cevapla: vardiya"), okuma uyarılarının önerileri, belirsiz dil seviyesi notu. Her birinin `etki` metni hangi kapıyı etkilediğini söyler.
  - Değiştiremeyeceklerin: CV görünümünde de takılan şartlar için "<şart>: bu ilan şimdilik sana uygun değil."

- [ ] **Adım 4: Testlerin geçtiğini gör.** `npm test` → bütün motor testleri geçer.

- [ ] **Adım 5: Commit.** `git commit -m "feat(motor): temel rapor ve uçtan uca akış"`

### Task 14 (Görev 14): Arayüz kabuğu, depo, Girdiler ve "Örnekle dene"

**Dosyalar:**
- Oluştur: `src/arayuz/depo.ts`, `src/arayuz/pdfjsTarayici.ts`, `src/arayuz/ekranlar/Girdiler.tsx`, `src/arayuz/bilesenler/EtiketRozeti.tsx`, `src/arayuz/bilesenler/UyariKutusu.tsx`, `src/arayuz/bilesenler/PerdeArkasi.tsx`, `.claude/launch.json`
- Değiştir: `src/arayuz/Uygulama.tsx`, `src/stil.css`, `.gitignore` (`.claude/`)
- Test: `tests/arayuz/depo.test.ts`

**Arayüzler:**
- Tüketir: `akisiCalistir`, `Girdiler`, `Sonuclar`, `cvOku`, `CvOkumaHatasi`, `ORNEK_ILANLAR`, `CvDuzeni`.
- Üretir: `type KaliciDurum = Pick<DepoDurumu, 'cvDosyasi' | 'ilanMetni' | 'kullaniciBilgileri' | 'ilanDuzeltmeleri' | 'seciliOkuyucu'>`; `depoOlustur(depolama: PersistStorage<KaliciDurum>, cvOkuyucu: (d: { ad: string; veri: Uint8Array }) => Promise<CvOkuma>)` → Zustand deposu; durum: `cvDosyasi: { ad: string; veri: Uint8Array } | null`, `cvOkuma: CvOkuma | null` (kalıcı değil, açılışta dosyadan yeniden okunur), `cvHata: string | null`, `cvOkunuyor: boolean`, `ilanMetni`, `kullaniciBilgileri`, `ilanDuzeltmeleri`, `seciliOkuyucu`, `ekran: EkranAdi`; eylemler: `cvYukle(ad, veri)`, `ornekYukle(duzen: CvDuzeni, ilanId: string)`, `ilanAyarla(metin)`, `bilgiGuncelle(p: Partial<AdayBilgileri>)`, `duzeltmeGuncelle(p: Partial<IlanDuzeltmeleri>)`, `okuyucuSec(o)`, `ekranSec(e)`, `hepsiniSil()`. `type EkranAdi = 'girdiler' | 'rapor' | 'makinenin-gozu' | 'aday-kaydi' | 'ilan' | 'bilgiler' | 'kapi1' | 'kapi3' | 'ats101'`. `useSonuclar(): Sonuclar` (girdilerden `useMemo` ile; `bugun` açılışta bir kez alınır).

- [ ] **Adım 1: Başarısız testi yaz** (`bellekDepolama()` testte yazılan basit `Map` tabanlı depolama)

```ts
test('kalici alanlar ve hepsini sil', async () => {
  const d = bellekDepolama();
  const depo = depoOlustur(d, async () => { throw new Error('kullanılmaz'); });
  depo.getState().ilanAyarla('ilan'); depo.getState().bilgiGuncelle({ vardiya: true });
  await new Promise(r => setTimeout(r, 0));
  expect((await d.getItem('ats-rontgeni'))!.state).toMatchObject({ ilanMetni: 'ilan', kullaniciBilgileri: { vardiya: true } });
  expect((await d.getItem('ats-rontgeni'))!.state).not.toHaveProperty('cvOkuma');
  await depo.getState().hepsiniSil();
  expect(depo.getState()).toMatchObject({ ilanMetni: '', kullaniciBilgileri: {}, cvDosyasi: null, cvOkuma: null });
  expect(await d.getItem('ats-rontgeni')).toBeNull();
});
test('cv okuma hatasi Turkce mesaja doner', async () => {
  const depo = depoOlustur(bellekDepolama(), async () => { throw new CvOkumaHatasi('parolali'); });
  await depo.getState().cvYukle('cv.pdf', new Uint8Array([1]));
  expect(depo.getState().cvHata).toBe('Bu PDF parolayla korunuyor. ATS\'ler de parolalı dosyayı okuyamaz; parolasız bir kopya yükle.');
});
```

- [ ] **Adım 2: Testlerin başarısız olduğunu gör.**

- [ ] **Adım 3: Depoyu yaz.** Zustand `persist`, ad `ats-rontgeni`, `partialize` ile kalıcı alanlar: `cvDosyasi`, `ilanMetni`, `kullaniciBilgileri`, `ilanDuzeltmeleri`, `seciliOkuyucu`. Tarayıcı depolaması JSON'a çevirmeden `idb-keyval`'ın `get/set/del`'iyle yazan bir `PersistStorage` (Uint8Array olduğu gibi saklanır). Açılışta (`onRehydrateStorage`) `cvDosyasi` varsa yeniden okunur. Hata mesajları `CvOkumaHatasi.kod`'a göre (`bos-dosya`, `bozuk`, `parolali`, `desteklenmiyor`), `metinler.ts`'te.

- [ ] **Adım 4: Testlerin geçtiğini gör.**

- [ ] **Adım 5: Kabuk ve Girdiler.** `pdfjsTarayici.ts`: `pdfjs-dist` + `pdfjs-dist/build/pdf.worker.min.mjs?url` ile çalışan; ikisi de `cvYukle` ilk çağrıldığında dinamik yüklenir. Kabuk: üstte ad, "CV'n bu cihazdan çıkmaz" notu (tıklayınca nasıl doğrulanacağı: geliştirici araçları → Ağ sekmesi), gezinti (Girdiler, Rapor, Makinenin gözü, Aday kaydı, İlan analizi, Bilgilerin, Kapı 1, Kapı 3, ATS 101), iki adımlı "Tüm verilerimi sil" (tarayıcı diyaloğu yok). Girdiler: PDF/DOCX seçme + sürükle bırak, ilan metin kutusu ("LinkedIn ilan sayfasının tamamını kopyalayıp yapıştır"), "Örnekle dene" (üç CV düzeni × dört ilan; varsayılan canva-benzeri + musteri-hizmetleri-en; dosya `import.meta.env.BASE_URL + 'ornekler/<düzen>.pdf'`), okunuyor göstergesi, hata kutusu, ikisi de hazırsa "Raporu gör". Masaüstünde iki sütun, dar ekranda alt alta. Görsel tasarımda `frontend-design` becerisi kullanılır; LinkedIn'e benzemeyen sade bir görünüm.

- [ ] **Adım 6: Tarayıcıda doğrula.** `.claude/launch.json`: `{ "name": "ats", "runtimeExecutable": "npm", "runtimeArgs": ["run", "dev"], "port": 5173 }`; önizleme `http://localhost:5173/ATS/`. Beklenen: "Örnekle dene" ile CV ve ilan yüklenir; sayfa yenilenince girdiler durur; "Tüm verilerimi sil" hepsini boşaltır; ağ isteklerinin hepsi aynı kaynaktan; konsolda hata yok.

- [ ] **Adım 7: Commit.** `git commit -m "feat(arayuz): kabuk, kalıcı depo, girdiler ve örnekle dene"`

### Task 15 (Görev 15): Makinenin gözü ve Aday kaydı ekranları

**Dosyalar:**
- Oluştur: `src/arayuz/bilesenler/PdfSayfasi.tsx`, `src/arayuz/ekranlar/MakineninGozu.tsx`, `src/arayuz/ekranlar/AdayKaydiEkrani.tsx`
- Değiştir: `src/arayuz/Uygulama.tsx`, `src/veri/metinler.ts` (Perde arkası metni)

**Arayüzler:**
- Tüketir: `CvOkuma`, `OkunanSatir`, `Uyari`, `AdayKaydi`, depo ve `useSonuclar`.
- Üretir: `<PdfSayfasi veri={Uint8Array} sayfa={number} satirlar={OkunanSatir[]} secili={number | null} onSec={(no) => void} />`.

- [ ] **Adım 1: PDF görünümü ve okuma sırası katmanı.** Sayfa pdf.js ile kaba çizilir (kapsayıcı genişliğine ölçek). Her satırın `kutu`'su ekrana çevrilir (`x × ölçek`, `(sayfaYüksekliği − y − yükseklik) × ölçek`) ve sol üstüne okuma sırası numarası yazılır. Seçili satır vurgulanır.
- [ ] **Adım 2: Okuyucu sekmeleri ve metin paneli.** Sekmeler Basit / Satır / Akıllı (DOCX'te Basit / Tam). Seçilen sekme depodaki `seciliOkuyucu`'yu da değiştirir (Kapı 3 bu okumayı kullanır). Sağda numaralı satırlar; satıra tıklamak PDF'te kutuyu, kutuya tıklamak satırı vurgular. Üstte uyarılar (önce kritik), her biri ne oldu / neden önemli / ne yapmalı ve örnekleriyle. Altta Perde arkası paneli.
- [ ] **Adım 3: Aday kaydı ekranı.** Basit ve akıllı kayıt yan yana (satır okuyucu isteğe bağlı üçüncü sütun). Her alanın yanında kaynak: "İsim: SKILLS · kural: ilk boş olmayan satır (basit okuyucu)". İşler (unvan, şirket, tarih, maddeler), toplam deneyim, boşluklar (6 ayı geçen uyarı rozetli), eğitim, diller (eşleme notu ve belirsizlik), ehliyet, askerlik, bölümler (boş kalan bölümler vurgulu).
- [ ] **Adım 4: Tarayıcıda doğrula.** Canva benzeri örnekle: Basit sekmesinde "1" numarası sayfanın altında, Akıllı'da ismin yanında; 1. satıra tıklayınca PDF'te ilgili kutu vurgulanır; uyarılarda yapışık kelime örneği "Feb 2026Customer…"; Aday kaydında basit "SKILLS", akıllı "DENİZ ÖRNEK". İki sütunlu örnekte Satır sekmesinde "CONTACT SUMMARY" satırı görünür. Telefon genişliğinde (375 px) PDF ve metin alt alta.
- [ ] **Adım 5: Commit.** `git commit -m "feat(arayuz): makinenin gözü ve aday kaydı"`

### Task 16 (Görev 16): İlan analizi, Bilgilerin, Kapı 1, Kapı 3, Rapor ve ATS 101

**Dosyalar:**
- Oluştur: `src/arayuz/ekranlar/IlanAnalizi.tsx`, `Bilgiler.tsx`, `Kapi1Ekrani.tsx`, `Kapi3Ekrani.tsx`, `Rapor.tsx`, `Ats101.tsx` (hepsi `src/arayuz/ekranlar/` altında)
- Değiştir: `src/arayuz/Uygulama.tsx`, `src/stil.css` (yazdırma stili), `src/veri/metinler.ts`

**Arayüzler:**
- Tüketir: `Sonuclar`, depo eylemleri (`duzeltmeGuncelle`, `bilgiGuncelle`, `okuyucuSec`), `EtiketRozeti`, `PerdeArkasi`, `UyariKutusu`.

- [ ] **Adım 1: İlan analizi.** Üst bilgi ve istatistikler (etiket `gercek`); şart listesi: tür, değer, olmazsa olmaz / artı düğmesi, kaynak cümle (şart ifadesi vurgulu), çalışan kural; değer düzenleme, silme, şart ekleme formu; değişenler "senin düzeltmen" rozetli. Kelimeler eklenip çıkarılabilen çipler; sözlük dışı öneriler tıklanınca eklenir. Rol ailesi ve nedeni.
- [ ] **Adım 2: Bilgilerin.** Tasarım §6.3'teki bütün alanlar; her alanın yanında "CV'den: …" ve farklıysa işaret; her deneyim şartı için sayılan işler onay kutularıyla; askerlik seçenekleri Tamamlandı / Muaf / Tecilli / Yapılmadı / Benim için geçerli değil (cinsiyet sorulmaz; ilan askerlikten bahsetmiyorsa alan katlanmış durur); vardiya ve hafta sonu soruları yalnız ilan istiyorsa.
- [ ] **Adım 3: Kapı 1 ve Kapı 3.** Kapı 1: "Form cevaplarına göre" / "CV'den okunana göre" geçişi; soru, istenen, cevap, durum (geçti / takıldı / bilgi eksik), yakın kalanlar, dürüst öneriler, uyumsuzluklar, "şartları karşılamıyor" grubu açıklaması. Kapı 3: dört grup, her kelimenin nedeni ve CV metninde vurgulu yeri, dil farkı kutusu, ATS formu (basit ve akıllı yan yana, sorunlu alanlar işaretli), tutarlılık listesi; Kapı 1'de elendiyse üstte "1. kapıyı geçseydin" etiketi. İkisinde de Perde arkası (LinkedIn, Workday, Greenhouse, Lever, Taleo, Kariyer.net; %75 efsanesi; beyaz yazı numarasının neden ters teptiği; "ATS reddetti" ile "kimse bakmadı" farkı). İddialar dikkatli dille ("genellikle", "çoğu şirkette").
- [ ] **Adım 4: Rapor.** Tasarım §5'teki kaba görünüme yakın: her kapının durumu, en önemli nedenler, etiket rozetleri; Kapı 2 ve 4 "2. aşamada geliyor"; değiştirebileceklerin (etkisiyle) ve değiştiremeyeceklerin; "Yazdır / PDF olarak kaydet" düğmesi; yazdırma stili gezintiyi ve düğmeleri gizler.
- [ ] **Adım 5: ATS 101.** Dört kapının çizimi (düz SVG ya da HTML), kısa sözlük (ATS, okuyucu / parser, eleme sorusu, olmazsa olmaz, anahtar kelime, boolean arama, Kolay Başvuru, "şartları karşılamıyor" grubu), efsaneler ve çekinceler; neyin gerçek, neyin simülasyon, neyin varsayım olduğu.
- [ ] **Adım 6: Tarayıcıda doğrula.** Örnekle (canva + musteri-hizmetleri-en): Rapor'da Kapı 1 "Elendin" (İngilizce takıldı, vardiya bilgi eksik). Bilgilerin'de vardiyaya "Evet" → Kapı 1'de vardiya sorusu geçti olur. İlan analizinde İngilizce şartını "artı" yap → Kapı 1 geçti olur ve Kapı 3'teki "1. kapıyı geçseydin" etiketi kalkar. Kapı 3'te bir kelime ekle → ilgili grupta görünür. Okuyucuyu Basit'e çevir → Kapı 3 sayıları değişir. Yazdırma önizlemesinde gezinti görünmez. Konsolda hata yok.
- [ ] **Adım 7: Commit.** `git commit -m "feat(arayuz): ilan analizi, bilgiler, kapılar, rapor ve ATS 101"`

### Task 17 (Görev 17): Son kontrol, gerçek CV ile yerel test, yayın

**Dosyalar:**
- Değiştir: `README.md` (1. aşamada neler var), gerekirse okuyucu eşikleri
- Repo dışı: geçici klasörde `gercek-cv-testi.ts` (commit'lenmez)

- [ ] **Adım 1: Bütün kontroller.** `npm test`, `npm run build`, `npm run gizlilik -- --hepsi` → hepsi temiz.
- [ ] **Adım 2: Gerçek CV ile yerel test (repo dışında).** Geçici klasördeki betik, repodaki motor modüllerini içe aktarıp yolu komut satırından verilen PDF'i okur ve yalnız ekrana yazar: her okuyucunun ilk 5 satırı, isim alanı ve kuralı, uyarı kodları, akıllı kaydın işleri, tarihleri ve toplam deneyimi. Beklenen (tasarım §11): basit okuyucu ismi "SKILLS" bulur, sayfayı aşağıdan yukarı okur, tarihler unvanlara yapışık; akıllı okuyucu bunları düzeltir. Akıllı okuyucu yanılırsa, aynı yapıyı taklit eden hayali bir örnekle başarısız bir test yazılır, eşikler düzeltilir (kişisel veri teste girmez).
- [ ] **Adım 3: Commit ve gönder.** `git status` (kişisel dosya yok), `npm run gizlilik`, commit, `git push`. İş akışı yeşil.
- [ ] **Adım 4: Canlı doğrulama.** `https://atovski.github.io/ATS/` tarayıcıda açılır: "Örnekle dene" çalışır, rapor görünür, ağ isteklerinin hepsi `atovski.github.io`'dan, konsolda CSP ihlali yok.

---

## Kapsam dışı (2. ve 3. aşama)

Kapı 2 (hayali havuz, puan formülü, kaydırıcılar ve hazır ayarlar, çoklu havuz, kart görünümü, düzeltmeler, en kısa yol), Kapı 4, İK araması, raporun tamamı, sürüm karşılaştırma, başvuru hunisi ve LinkedIn profil PDF testi ayrı planlarla gelir. Tohumlu rastgele üreteç de Kapı 2 ile birlikte yazılır.
