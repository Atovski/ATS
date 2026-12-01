// Son gözden geçirmede bulunan sorunların testleri (hepsi hayali verilerle).
import { ilanAnalizEt } from '../../src/motor/ilan/analiz';
import { tarihAraligiBul } from '../../src/motor/cv/tarih';
import { bolumlereAyir } from '../../src/motor/cv/bolumler';
import { isleriCikar } from '../../src/motor/cv/alanlar';
import { yoneticilikDeneyimi } from '../../src/motor/cv/deneyim';
import { adayKaydiOlustur } from '../../src/motor/cv/kayit';
import { akilliOku } from '../../src/motor/pdf/okuyucular';
import { docxOku } from '../../src/motor/docx/oku';
import { docxUret } from '../../ornekler/ornekDocx';
import { cvdenBilgiler, etkinBilgiler } from '../../src/motor/bilgiler';
import { kapi1 } from '../../src/motor/kapilar/kapi1';
import type { Is, Sart } from '../../src/motor/tipler';
import { BUGUN, belge, ilanMetni, oge, okuma, ornekKayit } from '../yardimci';

const tur = (s: Sart[], t: Sart['tur']) => s.filter(x => x.tur === t);

test('ilanin kendi "About the company" basligi aciklamayi kesmez', () => {
  const metin = [
    'Örnek Destek A.Ş.', 'Customer Service Agent', 'Istanbul, Türkiye · 2 days ago · 30 applicants', 'About the job',
    'About the company', 'Örnek Destek is a fictional outsourcing company.', 'Requirements',
    '• 2+ years of customer service experience', '• Fluent English', 'Show more', 'About the company', 'Örnek Destek A.Ş.', '1,234 followers',
  ].join('\n');
  const r = ilanAnalizEt(metin);
  expect(r.aciklama).toContain('2+ years');
  expect(r.sartlar.map(s => s.tur)).toEqual(expect.arrayContaining(['deneyim', 'dil']));
});

test('taninmayan baslik onceki bolumu devralmaz; sirket tanitimindaki yil sart sayilmaz', () => {
  const r = ilanAnalizEt(
    ['Customer Support Specialist', 'Örnek A.Ş. is a company with 15 years of experience in customer service.', 'Responsibilities:', '• Answer customer emails', 'What you bring:', '• 3+ years of customer service experience', '• Fluent English', "• Bachelor's degree"].join('\n'),
  );
  expect(tur(r.sartlar, 'deneyim').map(s => (s.deger as { minYil: number }).minYil)).toEqual([3]);
  expect(r.sartlar.map(s => s.tur)).toEqual(expect.arrayContaining(['dil', 'egitim']));
});

test('"Size Neler Sunuyoruz?" yan hak bolumudur', () => {
  const s = ilanAnalizEt(['Aranan Nitelikler', '- En az 1 yıl satış deneyimi', 'Size Neler Sunuyoruz?', '- Ulaşım desteği', '- Vardiya primi', '- Hafta sonu izinli'].join('\n')).sartlar;
  expect([...tur(s, 'calisma-duzeni'), ...tur(s, 'konum')]).toEqual([]);
});

test('olumsuz calisma duzeni sart sayilmaz', () => {
  expect(tur(ilanAnalizEt('Requirements:\nNo weekend work, no shifts.').sartlar, 'calisma-duzeni')).toEqual([]);
});

test('bir cumlede iki dil iki ayri sart', () => {
  const dil = (m: string) => tur(ilanAnalizEt(`Requirements:\n${m}`).sartlar, 'dil').map(x => [(x.deger as { dil: string }).dil, (x.deger as { seviye: string }).seviye]);
  expect(dil('Fluent in Turkish and English')).toEqual([['turkce', 'C1'], ['ingilizce', 'C1']]);
  expect(dil('Native Turkish, B2 English')).toEqual([['turkce', 'C2'], ['ingilizce', 'B2']]);
});

test('yonetim kelimesi yakinda degilse deneyim sarti kalir; Turkce yil ekleri ve tireli yil', () => {
  const s = ilanAnalizEt('Requirements:\n3+ years of customer service experience and strong leadership skills').sartlar;
  expect(tur(s, 'deneyim')[0]).toMatchObject({ deger: { minYil: 3 } });
  expect(tur(s, 'yoneticilik')).toEqual([]);
  expect(tur(ilanAnalizEt('Aranan Nitelikler\n- Çağrı merkezinde 5 yıldan fazla deneyim').sartlar, 'deneyim')[0]).toMatchObject({ deger: { minYil: 5 } });
  expect(tur(ilanAnalizEt('Aranan Nitelikler\n- Satışta 3 yılı aşkın tecrübe').sartlar, 'deneyim')[0]).toMatchObject({ deger: { minYil: 3 } });
  expect(tur(ilanAnalizEt('Requirements:\n5-year experience in sales').sartlar, 'deneyim')[0]).toMatchObject({ deger: { minYil: 5 } });
});

test('Turkce yonetici unvanlari sayilir, yanlis eslesmeler sayilmaz', () => {
  const is = (unvan: string, maddeler: string[] = []): Is => ({ unvan, sirket: null, tarih: { bas: { yil: 2020, ay: 1 }, bit: { yil: 2020, ay: 12 }, ham: '' }, maddeler, satirlar: [] });
  for (const u of ['Takım Lideri', 'Çağrı Merkezi Süpervizörü', 'Müşteri Hizmetleri Yöneticisi', 'Mağaza Müdürü']) expect(yoneticilikDeneyimi([is(u)], BUGUN).ay).toBe(12);
  expect(yoneticilikDeneyimi([is('Lead Generation Specialist')], BUGUN).ay).toBe(0);
  expect(yoneticilikDeneyimi([is('Agent', ['Worked in a team of 12 agents'])], BUGUN).ay).toBe(0);
  expect(yoneticilikDeneyimi([is('Agent', ['10 kişilik ekibi yönettim'])], BUGUN)).toMatchObject({ ay: 12, ekipBuyuklugu: 10 });
});

test('acik uclu ve tek tarihli guncel is listelenir', () => {
  expect(tarihAraligiBul('Since March 2024')?.aralik.bit).toBe('halen');
  expect(tarihAraligiBul('Mart 2024 - devam')?.aralik.bit).toBe('halen');
  const o = okuma(['EXPERIENCE', 'Team Lead | Örnek A.Ş.   Mar 2024 –', '• Led 6 agents', 'Agent | Hayali Ltd.   Jan 2020 - Feb 2024']);
  const isler = isleriCikar(o, bolumlereAyir(o.satirlar));
  expect(isler.map(i => i.unvan)).toEqual(['Team Lead', 'Agent']);
  expect(isler[0].tarih?.bit).toBe('halen');
});

test('ayni satir izgarasindaki iki sutun da ayrilir', () => {
  const sol = ['CONTACT', 'deniz@example.com', '+90 555 000 00 00', 'SKILLS', 'Zendesk', 'Live Chat'];
  const sag = ['SUMMARY', 'Customer service specialist with six years', 'of call center experience and calm manner', 'EXPERIENCE', 'Customer Support Specialist at Örnek', 'Handled many customer requests every day'];
  const b = belge([...sol.map((m, i) => oge(m, 40, 700 - i * 14)), ...sag.map((m, i) => oge(m, 230, 700 - i * 14))]);
  const a = akilliOku(b);
  expect(a.satirlar.some(s => s.metin.includes('CONTACT') && s.metin.includes('SUMMARY'))).toBe(false);
  expect(a.sutunluSayfalar).toEqual([1]);
});

test('DOCX metin kutusu tam okumada bir kez gecer ve kayip sayilmaz', async () => {
  const kutu =
    '<w:p><w:r><w:t>Before box</w:t></w:r><w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wps:txbx><w:txbxContent><w:p><w:r><w:t>Text box line</w:t></w:r></w:p></w:txbxContent></wps:txbx></w:drawing></mc:Choice>' +
    '<mc:Fallback><w:pict><v:textbox><w:txbxContent><w:p><w:r><w:t>Text box line</w:t></w:r></w:p></w:txbxContent></v:textbox></w:pict></mc:Fallback></mc:AlternateContent></w:r><w:r><w:t xml:space="preserve"> after box</w:t></w:r></w:p>';
  const r = await docxOku(await docxUret({ govde: ['SUMMARY'], govdeXml: kutu }));
  expect(r.akilli.metin.split('Text box line').length - 1).toBe(1);
  expect(r.akilli.metin).toContain('after box');
  expect(r.kayiplar).toEqual([]);
});

test('ehliyet aktif secimi CV deki sinifi silmez', async () => {
  const k = await ornekKayit();
  const cv = cvdenBilgiler(k, ilanAnalizEt(ilanMetni('satis-tr')), BUGUN);
  expect(etkinBilgiler(cv, { ehliyet: { sinif: null, aktif: true } }, k, BUGUN).bilgiler.ehliyet).toEqual({ sinif: 'B', aktif: true });
});

test('eslemeyle cikan dil seviyesi farki kesin eleme degil; kullanici ve ilan acikca yazdiysa kesin', async () => {
  const k = await ornekKayit();
  const ilan = ilanAnalizEt(ilanMetni('musteri-hizmetleri-en'));
  const cv = cvdenBilgiler(k, ilan, BUGUN);
  const g = kapi1(ilan, etkinBilgiler(cv, { vardiya: true }, k, BUGUN).bilgiler, cv).formGore;
  expect(g.sorular.find(s => s.tur === 'dil')).toMatchObject({ durum: 'belirsiz', varsayim: true, yakin: true });
  expect(g.durum).toBe('risk');
  const kesinIlan = ilanAnalizEt('Requirements:\nEnglish C1');
  const kesinCv = cvdenBilgiler(k, kesinIlan, BUGUN);
  const kesin = kapi1(kesinIlan, etkinBilgiler(kesinCv, { diller: [{ dil: 'ingilizce', seviye: 'B2' }] }, k, BUGUN).bilgiler, kesinCv).formGore;
  expect(kesin.sorular[0]).toMatchObject({ durum: 'takildi', varsayim: false });
});

test('isim satirindaki soyad sehir sayilmaz', () => {
  expect(adayKaydiOlustur(okuma(['MEHMET AYDIN', 'mehmet@example.com']), BUGUN).sehir.deger).toBeNull();
});
