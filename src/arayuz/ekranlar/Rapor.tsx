import type { EkranAdi } from '../depo';
import { useSonuclar } from '../uygulamaDeposu';
import { BosDurum, DurumRozeti, EkranaGit, EtiketRozeti } from '../bilesenler/ortak';

const AYRINTI: Partial<Record<1 | 2 | 3 | 4, EkranAdi>> = { 1: 'kapi1', 3: 'kapi3' };

export function Rapor() {
  const s = useSonuclar();
  if (!s.rapor) return <BosDurum mesaj="Rapor için hem CV hem ilan gerekli." />;
  const r = s.rapor;
  return (
    <section className="ekran rapor">
      <h2>Rapor</h2>
      <p className="ilan-basligi">{r.ilanBasligi}</p>

      <ol className="kapilar">
        {r.kapilar.map(k => (
          <li key={k.no} className={`kapi-satiri kapi-${k.durum}`}>
            <div className="kapi-no" aria-hidden="true">
              {k.no}
            </div>
            <div className="kapi-govde">
              <h3>
                Kapı {k.no}: {k.ad} <DurumRozeti durum={k.durum} />
              </h3>
              <p>
                {k.ozet} {k.durum !== 'yakinda' && <EtiketRozeti etiket={k.nedenler.some(n => n.etiket === 'varsayim') ? 'varsayim' : 'gercek'} />}
              </p>
              {k.nedenler.length > 0 && (
                <ul>
                  {k.nedenler.map((n, i) => (
                    <li key={i}>{n.metin}</li>
                  ))}
                </ul>
              )}
              {AYRINTI[k.no] && <EkranaGit ekran={AYRINTI[k.no]!}>Kapı {k.no} ayrıntıları</EkranaGit>}
            </div>
          </li>
        ))}
      </ol>

      <div className="iki-sutun">
        <div className="panel">
          <h3>Değiştirebileceklerin</h3>
          {r.degistirebileceklerin.length === 0 ? (
            <p>Şu an önerilecek bir düzeltme yok.</p>
          ) : (
            <ul className="oneriler">
              {r.degistirebileceklerin.map((d, i) => (
                <li key={i}>
                  {d.metin}
                  <span className="kaynak">Etkisi: {d.etki}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="soluk">Sadece doğruysa ekle. Yapmadığın bir şeyi yazmak görüşmede ortaya çıkar.</p>
        </div>
        <div className="panel">
          <h3>Değiştiremeyeceklerin</h3>
          {r.degistiremeyeceklerin.length === 0 ? (
            <p>Bu ilanda tutmadığın bir olmazsa olmaz şart görünmüyor.</p>
          ) : (
            <ul className="oneriler">
              {r.degistiremeyeceklerin.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          )}
          <p className="soluk">Enerjini şartlarını tuttuğun ilanlara harcamak, her ilana başvurmaktan daha çok dönüş getirir.</p>
        </div>
      </div>

      <p className="soluk etiket-aciklama">
        <EtiketRozeti etiket="gercek" /> CV'nden ve ilandan okunan bilgi. <EtiketRozeti etiket="simulasyon" /> hayali havuzla tahmin (2. aşamada).{' '}
        <EtiketRozeti etiket="varsayim" /> açıkça seçilmiş bir sayı ya da eşleme.
      </p>
      <button type="button" className="dugme" onClick={() => window.print()}>
        Yazdır ya da PDF olarak kaydet
      </button>
    </section>
  );
}
