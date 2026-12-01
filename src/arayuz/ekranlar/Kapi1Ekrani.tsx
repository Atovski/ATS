import { useState } from 'react';
import { useSonuclar } from '../uygulamaDeposu';
import { BosDurum, DurumRozeti, EkranaGit, EtiketRozeti, PerdeArkasi } from '../bilesenler/ortak';

export function Kapi1Ekrani() {
  const s = useSonuclar();
  const [gorunum, setGorunum] = useState<'form' | 'cv'>('form');
  if (!s.kapi1) return <BosDurum mesaj="Kapı 1 için hem CV hem ilan gerekli." />;
  const g = gorunum === 'form' ? s.kapi1.formGore : s.kapi1.cvGore;

  return (
    <section className="ekran">
      <h2>Kapı 1: Eleme soruları</h2>
      <p className="giris">
        LinkedIn, işverenin olmazsa olmaz dediği şartları başvuru sırasında soru olarak sorar. Bir soruya uymayan başvuru ayrı bir gruba ("şartları
        karşılamıyor") alınır. İK bu grubu çoğu zaman açmaz. Şirket otomatik red ayarladıysa birkaç gün içinde red mesajı gelir; ayarlamadıysa
        hiçbir şey gelmez.
      </p>

      <div className="sekmeler" role="tablist" aria-label="Görünüm">
        <button type="button" role="tab" aria-selected={gorunum === 'form'} className={gorunum === 'form' ? 'sekme secili' : 'sekme'} onClick={() => setGorunum('form')}>
          Form cevaplarına göre (LinkedIn)
        </button>
        <button type="button" role="tab" aria-selected={gorunum === 'cv'} className={gorunum === 'cv' ? 'sekme secili' : 'sekme'} onClick={() => setGorunum('cv')}>
          CV'den okunana göre (şirketin ATS'si)
        </button>
      </div>
      <p className="soluk">
        {gorunum === 'form'
          ? 'Cevaplar "Bilgilerin" ekranından gelir; orada düzeltebilirsin.'
          : "Şirketin ATS'si aynı kuralı CV'den okuduğu alanlara uygularsa olacaklar."}
      </p>

      <p className="kapi-ozet">
        <DurumRozeti durum={g.durum} /> {g.ozet} <EtiketRozeti etiket={g.sorular.some(q => q.varsayim) ? 'varsayim' : 'gercek'} />
      </p>

      {g.sorular.length === 0 ? (
        <EkranaGit ekran="ilan">İlan analizinde şartlara bak</EkranaGit>
      ) : (
        <div className="tablo-kap">
          <table className="tablo">
            <thead>
              <tr>
                <th scope="col">Soru</th>
                <th scope="col">İstenen</th>
                <th scope="col">Cevap</th>
                <th scope="col">Sonuç</th>
              </tr>
            </thead>
            <tbody>
              {g.sorular.map(q => (
                <tr key={q.sartId}>
                  <td>
                    {q.soru}
                    <span className="kaynak">İlandaki cümle: "{q.kaynakCumle}"</span>
                  </td>
                  <td>{q.istenen}</td>
                  <td>{q.cevap}</td>
                  <td>
                    <DurumRozeti durum={q.durum} />
                    {q.yakin && <span className="yakin"> yakın kaldın</span>}
                    {q.varsayim && <EtiketRozeti etiket="varsayim" />}
                    <span className="kaynak">{q.neden}</span>
                    {q.oneri && <span className="oneri">{q.oneri}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {s.kapi1.uyumsuzluklar.length > 0 && (
        <div className="panel uyumsuzluk">
          <h3>Form ile CV arasında</h3>
          <ul>
            {s.kapi1.uyumsuzluklar.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="eylem-satiri">
        <EkranaGit ekran="bilgiler">Cevaplarını düzenle</EkranaGit>
        <EkranaGit ekran="ilan">Şartları düzenle</EkranaGit>
      </div>

      <PerdeArkasi>
        <p>
          İşveren ilanı açarken LinkedIn'in hazır sorularından seçer (deneyim yılı, eğitim, dil, konum, çalışma izni gibi) ve hangilerinin olmazsa
          olmaz olduğunu belirtir. Bu araç olmazsa olmaz şartları ilan metninden tahmin eder; gerçekte hangi sorunun sorulduğuna işveren karar verir.
        </p>
        <p>
          Kendi sitesinden başvuru alan şirketler (Workday, Greenhouse, Lever gibi) benzer eleme soruları sorar. Kariyer.net de ilan bazında soru
          sorabilir. Hiçbir durumda yanlış cevap vermek iyi bir fikir değildir: cevaplar CV'yle ve görüşmeyle karşılaştırılır.
        </p>
      </PerdeArkasi>
    </section>
  );
}
