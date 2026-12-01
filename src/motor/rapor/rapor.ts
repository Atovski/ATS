// Temel rapor (tasarım §5 ve §6.9): kapı durumları, en önemli nedenler, değiştirebileceklerin ve
// değiştiremeyeceklerin. 1. aşamada Kapı 2 ve 4 "yakında" görünür.
import type { AdayKaydi, IlanAnalizi, Kapi1Sonucu, Kapi1Sorusu, Kapi3Sonucu, Rapor, RaporKapisi, Sart, Uyari } from '../tipler';
import { DIL_ADLARI } from '../../veri/dilSeviyeleri';

function konu(soru: Kapi1Sorusu, sart: Sart | undefined): string {
  switch (sart?.tur) {
    case 'deneyim':
      return sart.deger.alan ? `"${sart.deger.alan}" deneyimi` : 'deneyim yılı';
    case 'yoneticilik':
      return 'ekip yönetimi deneyimi';
    case 'egitim':
      return 'eğitim derecesi';
    case 'dil':
      return `${DIL_ADLARI[sart.deger.dil] ?? sart.deger.dil} seviyesi`;
    case 'askerlik':
      return 'askerlik durumu';
    case 'ehliyet':
      return 'ehliyet';
    case 'konum':
      return 'konum';
    case 'calisma-duzeni':
      return sart.deger.duzen === 'vardiya' ? 'vardiya' : 'hafta sonu çalışma';
    default:
      return soru.soru;
  }
}

const buyukBasla = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

export function raporOlustur(p: { ilan: IlanAnalizi; kapi1: Kapi1Sonucu; kapi3: Kapi3Sonucu; uyarilar: Uyari[]; kayit?: AdayKaydi }): Rapor {
  const { ilan, kapi1, kapi3, uyarilar, kayit } = p;
  const sartBul = (id: string) => ilan.sartlar.find(s => s.id === id);
  const form = kapi1.formGore;

  const k1: RaporKapisi = {
    no: 1,
    ad: 'Eleme soruları',
    durum: form.durum,
    ozet:
      form.durum === 'elendi'
        ? 'Elendin: olmazsa olmaz bir soruya takıldın. Başvurun "şartları karşılamıyor" grubuna düşer.'
        : form.durum === 'risk'
          ? `Sonuç belirsiz: bir eleme sorusu, ifadelerden eşlenen dil seviyesine (varsayım) dayanıyor.${form.sorular.some(s => s.durum === 'bilgi-eksik') ? ' Ayrıca bazı soruların cevabı eksik.' : ''}`
        : form.durum === 'bilgi-eksik'
          ? 'Bazı soruların cevabı eksik; "Bilgilerin" ekranından tamamla.'
          : form.sorular.length === 0
            ? 'İlanda olmazsa olmaz şart bulunamadı.'
            : 'Bütün eleme sorularını geçiyorsun.',
    nedenler: form.sorular
      .filter(s => s.durum !== 'gecti')
      .map(s => ({
        metin: `${buyukBasla(konu(s, sartBul(s.sartId)))}: ${s.neden}`,
        etiket: s.varsayim || sartBul(s.sartId)?.kural.includes('varsayılan') ? ('varsayim' as const) : ('gercek' as const),
      })),
  };
  const k2: RaporKapisi = { no: 2, ad: 'Başvuran listesi', durum: 'yakinda', ozet: 'Bu kapı 2. aşamada geliyor.', nedenler: [] };

  const r = kapi3.rapor;
  const sorunluAlanlar = kapi3.atsFormu.filter(f => f.sorun && f.sorun !== 'İki okuyucu da bulamadı.');
  const kritik = uyarilar.some(u => u.onem === 'kritik');
  let ozet3 = `İlandaki ${r.ozet.toplam} kelimeden ${r.ozet.birebir} tanesi birebir, ${r.ozet.esAnlamli} tanesi eş anlamlısıyla CV'nde var.`;
  if (kapi3.gecseydin) ozet3 = `1. kapıyı geçseydin: ${ozet3.charAt(0).toLocaleLowerCase('tr')}${ozet3.slice(1)}`;
  const eksikler = r.satirlar.filter(s => s.grup === 'yok').sort((a, b) => b.agirlik - a.agirlik);
  const yanlislar = r.satirlar.filter(s => s.grup === 'yanlis');
  const k3: RaporKapisi = {
    no: 3,
    ad: 'CV açılır',
    durum: r.ozet.agirlikliKapsama < 0.6 || kritik || sorunluAlanlar.length > 0 ? 'risk' : 'gecti',
    ozet: ozet3,
    nedenler: [
      ...(eksikler.length ? [{ metin: `Eksik kelimeler: ${eksikler.slice(0, 6).map(s => s.terim).join(', ')}`, etiket: 'gercek' as const }] : []),
      ...(yanlislar.length ? [{ metin: `Yanlış eşleşme: ${yanlislar.map(s => `${s.terim} (${s.bulunan})`).join(', ')}`, etiket: 'gercek' as const }] : []),
      ...sorunluAlanlar.slice(0, 3).map(f => ({ metin: `ATS formu, ${f.alan}: ${f.sorun}`, etiket: 'gercek' as const })),
    ],
  };
  const k4: RaporKapisi = { no: 4, ad: 'İlk bakış', durum: 'yakinda', ozet: 'Bu kapı 2. aşamada geliyor.', nedenler: [] };

  const degistirebileceklerin: Rapor['degistirebileceklerin'] = [];
  if (eksikler.length > 0) {
    degistirebileceklerin.push({ metin: `Yaptıysan CV'ne bu kelimelerle yaz: ${eksikler.slice(0, 5).map(s => s.terim).join(', ')}.`, etki: 'Kapı 3: kelime eşleşmesi (Kapı 2\'de beceri eşleşmesi)' });
  }
  for (const s of form.sorular.filter(x => x.durum === 'belirsiz')) {
    degistirebileceklerin.push({ metin: `${buyukBasla(konu(s, sartBul(s.sartId)))}: ${s.neden} Gerçek seviyeni "Bilgilerin" ekranında seç; CV'ne de seviyeni (ör. C1) açıkça yaz.`, etki: 'Kapı 1: eleme sorusu' });
  }
  for (const s of form.sorular.filter(x => x.durum === 'bilgi-eksik')) {
    degistirebileceklerin.push({ metin: `Formda cevapla: ${konu(s, sartBul(s.sartId))} (${s.soru})`, etki: 'Kapı 1: eleme sorusu' });
  }
  for (const u of kapi1.uyumsuzluklar) degistirebileceklerin.push({ metin: u, etki: 'Kapı 1 (CV\'den okunana göre) ve Kapı 3 tutarlılık' });
  const gorulenKod = new Set<string>();
  for (const u of uyarilar.filter(x => x.onem !== 'bilgi')) {
    if (gorulenKod.has(u.kod)) continue;
    gorulenKod.add(u.kod);
    degistirebileceklerin.push({ metin: `${u.baslik}: ${u.oneri}`, etki: 'Kapı 3: ATS\'nin CV\'yi okuması' });
  }
  for (const d of kayit?.diller.filter(x => x.belirsiz) ?? []) {
    degistirebileceklerin.push({ metin: `${DIL_ADLARI[d.dil] ?? d.dil}: ${d.eslemeNotu}`, etki: 'Kapı 1 (CV\'den okunana göre) ve Kapı 3' });
  }

  const degistiremeyeceklerin = form.sorular
    .filter((s, i) => s.durum === 'takildi' && kapi1.cvGore.sorular[i]?.durum !== 'gecti')
    .map(s => `${buyukBasla(konu(s, sartBul(s.sartId)))}: ${s.istenen} isteniyor, sende ${s.cevap}. Bu ilan şimdilik sana uygun değil${s.yakin ? ' (yakın kaldın)' : ''}.`);

  return {
    ilanBasligi: [ilan.ust.unvan, ilan.ust.sirket].filter(Boolean).join(' · ') || 'İlan',
    kapilar: [k1, k2, k3, k4],
    degistirebileceklerin,
    degistiremeyeceklerin,
    okumaUyarilari: uyarilar,
  };
}
