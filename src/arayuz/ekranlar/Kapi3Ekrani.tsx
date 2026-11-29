import type { ReactNode } from 'react';
import type { KelimeGrubu, KelimeSatiri, Okuyucu } from '../../motor/tipler';
import { depo, useDepo, useSonuclar } from '../uygulamaDeposu';
import { BosDurum, EtiketRozeti, PerdeArkasi } from '../bilesenler/ortak';
import { OKUYUCU_ADLARI } from '../../veri/metinler';

const GRUPLAR: { id: KelimeGrubu; ad: string; not: string }[] = [
  { id: 'birebir', ad: 'Birebir bulundu', not: 'Her ATS bunları bulur.' },
  { id: 'es-anlamli', ad: 'Eş anlamlısıyla ya da ekli hâliyle bulundu', not: "Akıllı eşleştirme bulur; eski tip ATS'ler bulamaz." },
  { id: 'yok', ad: 'Yok', not: "Yaptıysan, CV'ne bu kelimeyle yaz." },
  { id: 'yanlis', ad: 'Yanlış eşleşme', not: 'Basit metin araması bulur ama aslında yok.' },
];

const DIL_ADI = { tr: 'Türkçe', en: 'İngilizce', karisik: 'karışık' } as const;

function VurguluMetin({ metin, satirlar }: { metin: string; satirlar: KelimeSatiri[] }) {
  const araliklar = satirlar
    .filter(s => s.grup !== 'yok')
    .flatMap(s => s.konumlar.map(k => ({ ...k, sinif: `vurgu-${s.grup}`, baslik: s.terim })))
    .sort((a, b) => a.bas - b.bas);
  const parcalar: ReactNode[] = [];
  let i = 0;
  for (const a of araliklar) {
    if (a.bas < i) continue;
    if (a.bas > i) parcalar.push(metin.slice(i, a.bas));
    parcalar.push(
      <mark key={`${a.bas}-${a.baslik}`} className={a.sinif} title={a.baslik}>
        {metin.slice(a.bas, a.son)}
      </mark>,
    );
    i = a.son;
  }
  parcalar.push(metin.slice(i));
  return <div className="cv-metni">{parcalar}</div>;
}

export function Kapi3Ekrani() {
  const s = useSonuclar();
  const cv = useDepo(d => d.cvOkuma);
  const secili = useDepo(d => d.seciliOkuyucu);
  if (!s.kapi3 || !cv) return <BosDurum mesaj="Kapı 3 için hem CV hem ilan gerekli." />;
  const { rapor, atsFormu, celiskiler, gecseydin } = s.kapi3;
  const okuyucu: Okuyucu = cv.okumalar[secili] ? secili : 'akilli';
  const okuyucular = (['basit', 'satir', 'akilli'] as Okuyucu[]).filter(o => cv.okumalar[o]);

  return (
    <section className="ekran">
      <h2>Kapı 3: CV açılır</h2>
      {gecseydin && <p className="gecseydin">1. kapıda elendin. Aşağıdakiler "1. kapıyı geçseydin" ne olacağını gösterir.</p>}
      <p className="giris">
        Kartın ilgi çekerse İK CV'ni açar ya da şirket başvuruyu kendi ATS'sine aktarır. Orada iki şey olur: kelime araması ve form alanlarının
        CV'den doldurulması.
      </p>

      <div className="sekmeler" role="tablist" aria-label="Okuyucu">
        {okuyucular.map(o => (
          <button key={o} type="button" role="tab" aria-selected={okuyucu === o} className={okuyucu === o ? 'sekme secili' : 'sekme'} onClick={() => depo.getState().okuyucuSec(o)}>
            {OKUYUCU_ADLARI[o]}
          </button>
        ))}
      </div>

      <h3>Kelime raporu</h3>
      <p>
        İlandaki {rapor.ozet.toplam} kelimeden {rapor.ozet.birebir} tanesi birebir, {rapor.ozet.esAnlamli} tanesi eş anlamlısıyla bulundu. Ağırlıklı
        kapsama: %{Math.round(rapor.ozet.agirlikliKapsama * 100)}. <EtiketRozeti etiket="gercek" />
      </p>
      {rapor.dilFarki && (
        <p className="uyari uyari-bilgi">
          İlan {DIL_ADI[rapor.dilFarki.ilanDili]}, CV'n {DIL_ADI[rapor.dilFarki.cvDili]}. Birebir arama {rapor.dilFarki.birebirSayisi} kelime bulurken akıllı
          eşleştirme {rapor.dilFarki.akilliSayisi} kelime buluyor. Eski tip ATS ve İK araması çoğu zaman birebir çalışır; mümkünse CV'yi ilanın dilinde hazırla.
        </p>
      )}

      <div className="kelime-gruplari">
        {GRUPLAR.map(g => {
          const satirlar = rapor.satirlar.filter(x => x.grup === g.id);
          return (
            <div key={g.id} className={`panel kelime-grubu grup-${g.id}`}>
              <h4>
                {g.ad} ({satirlar.length})
              </h4>
              <p className="soluk">{g.not}</p>
              {satirlar.length > 0 && (
                <ul>
                  {satirlar.map(x => (
                    <li key={x.terim}>
                      <strong>{x.terim}</strong>
                      {x.agirlik === 2 && <span className="agirlik" title="Şart cümlesinden ya da unvandan; iki kat ağırlıklı"> ×2</span>}
                      {x.olmazsaOlmaz && <span className="olmazsa"> olmazsa olmaz</span>}
                      <span className="kaynak">{x.neden}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <details className="cv-metni-kap">
        <summary>Kelimelerin CV'deki yerleri ({OKUYUCU_ADLARI[okuyucu]})</summary>
        <VurguluMetin metin={cv.okumalar[okuyucu]!.metin} satirlar={rapor.satirlar} />
      </details>

      <h3>ATS formu</h3>
      <p>
        Workday'in "Autofill with Resume" özelliği gibi, ATS'nin CV'den dolduracağı alanlar. Eski tip bir ATS basit okuyucunun yazdığını kaydeder.
      </p>
      <div className="tablo-kap">
        <table className="tablo">
          <thead>
            <tr>
              <th scope="col">Alan</th>
              <th scope="col">Basit okuyucu</th>
              <th scope="col">Akıllı okuyucu</th>
              <th scope="col">Sorun</th>
            </tr>
          </thead>
          <tbody>
            {atsFormu.map(f => (
              <tr key={f.alan} className={f.sorun ? 'sorunlu' : undefined}>
                <th scope="row">{f.alan}</th>
                <td>{f.basit ?? <span className="bos-deger">boş</span>}</td>
                <td>{f.akilli ?? <span className="bos-deger">boş</span>}</td>
                <td>{f.sorun ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Form ile CV tutarlılığı</h3>
      {celiskiler.length === 0 ? (
        <p>Formdaki cevaplarınla CV'nden okunanlar arasında çelişki yok.</p>
      ) : (
        <ul>
          {celiskiler.map((c, i) => (
            <li key={i}>
              {c.neden} <span className="soluk">(form: {c.form}; CV: {c.cv})</span>
            </li>
          ))}
        </ul>
      )}

      <PerdeArkasi>
        <p>
          "CV'lerin %75'i ATS'de elenir" iddiası bir pazarlama efsanesi; çoğu ATS kendi kendine reddetmez. İK ATS'de kelimeyle arama yapar ve sonuçlara
          bakar. Kelimen CV'de yoksa ya da yapışık okunduysa aramada çıkmazsın: bu "reddedildin" değil, "kimse görmedi" demektir.
        </p>
        <p>
          Bazı ATS'ler eş anlamlıları ve Türkçe ekleri tanır, bazıları tanımaz. En güvenlisi, yaptığın işi ilandaki kelimelerle yazmaktır. Beyaz yazıyla
          gizli kelime eklemek ters teper: ATS'deki metin görünümünde İK onu görür.
        </p>
      </PerdeArkasi>
    </section>
  );
}
