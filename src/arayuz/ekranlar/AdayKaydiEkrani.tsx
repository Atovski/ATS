import { useState, type ReactNode } from 'react';
import type { AdayKaydi, Alan, Okuyucu } from '../../motor/tipler';
import { isAySayisi } from '../../motor/cv/deneyim';
import { useSonuclar } from '../uygulamaDeposu';
import { BosDurum, PerdeArkasi } from '../bilesenler/ortak';
import { OKUYUCU_ADLARI } from '../../veri/metinler';
import { DERECE_ADLARI } from '../../veri/egitim';
import { DIL_ADLARI } from '../../veri/dilSeviyeleri';
import { ASKERLIK_ADLARI } from '../../motor/bilgiler';

const BUGUN = new Date();
const BOLUM_ADLARI: Record<string, string> = {
  baslangic: 'Başlangıç (ilk başlıktan önce)', ozet: 'Özet', deneyim: 'Deneyim', egitim: 'Eğitim', beceriler: 'Beceriler', diller: 'Diller',
  sertifikalar: 'Sertifikalar', projeler: 'Projeler', basarilar: 'Başarılar', gonulluluk: 'Gönüllülük', referanslar: 'Referanslar',
  iletisim: 'İletişim', kisisel: 'Kişisel bilgiler', 'ilgi-alanlari': 'İlgi alanları',
};

const yilAy = (ay: number) => (ay >= 12 ? `${Math.floor(ay / 12)} yıl${ay % 12 ? ` ${ay % 12} ay` : ''}` : `${ay} ay`);

function Deger<T>({ alan, goster }: { alan: Alan<T>; goster?: (v: T) => ReactNode }) {
  if (alan.deger === null) return <span className="bos-deger">bulunamadı</span>;
  return (
    <>
      <span className="alan-degeri">{goster ? goster(alan.deger) : String(alan.deger)}</span>
      {alan.kaynak && (
        <span className="kaynak">
          Kaynak: {alan.kaynak.kural}
          {alan.kaynak.satirlar.length > 0 && `, ${alan.kaynak.satirlar.length > 1 ? 'satırlar' : 'satır'} ${alan.kaynak.satirlar.slice(0, 4).join(', ')}`}
        </span>
      )}
    </>
  );
}

function KayitSutunu({ k }: { k: AdayKaydi }) {
  return (
    <div className="kayit-sutunu panel">
      <h3>{OKUYUCU_ADLARI[k.okuyucu]}</h3>
      <dl className="kayit">
        <dt>İsim</dt>
        <dd><Deger alan={k.isim} /></dd>
        <dt>E-posta</dt>
        <dd><Deger alan={k.eposta} /></dd>
        <dt>Telefon</dt>
        <dd><Deger alan={k.telefon} /></dd>
        <dt>Şehir</dt>
        <dd><Deger alan={k.sehir} /></dd>
        <dt>LinkedIn</dt>
        <dd><Deger alan={k.linkedin} /></dd>
        <dt>Özet</dt>
        <dd><Deger alan={k.ozet} goster={v => (v.length > 160 ? `${v.slice(0, 160)}…` : v)} /></dd>
      </dl>

      <h4>İşler</h4>
      {k.isler.length === 0 ? (
        <p className="bos-deger">Hiç iş bulunamadı. Deneyim bölümü boş okunmuş olabilir.</p>
      ) : (
        <ul className="isler">
          {k.isler.map((is, i) => {
            const ay = isAySayisi(is.tarih, BUGUN);
            return (
              <li key={i}>
                <strong>{is.unvan || '(unvan yok)'}</strong>
                {is.sirket && <>, {is.sirket}</>}
                <br />
                <span className="soluk">
                  {is.tarih ? `${is.tarih.ham}${ay !== null ? ` (${yilAy(ay)})` : ' (süre hesaplanamadı)'}` : 'tarih yok'}; {is.maddeler.length} madde
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p>
        Toplam deneyim: <strong>{yilAy(k.toplamDeneyimAy)}</strong>
        {k.yoneticilik.ay > 0 && <>; yöneticilik: {yilAy(k.yoneticilik.ay)}</>}
      </p>
      {k.bosluklar.length > 0 && (
        <ul className="bosluklar">
          {k.bosluklar.map((b, i) => (
            <li key={i} className={b.uyari ? 'uyarili' : undefined}>
              {b.bit === 'bugun' ? `Son işten bugüne ${b.ay} ay boşluk` : `${b.bas.yil} ile ${b.bit.yil} arasında ${b.ay} ay boşluk`}
              {b.uyari && ' (6 aydan uzun)'}
            </li>
          ))}
        </ul>
      )}

      <h4>Eğitim</h4>
      {k.egitim.length === 0 ? (
        <p className="bos-deger">Eğitim bulunamadı.</p>
      ) : (
        <ul className="isler">
          {k.egitim.map((e, i) => (
            <li key={i}>
              {e.okul ?? '(okul yok)'}: {e.derece ? DERECE_ADLARI[e.derece] : <span className="bos-deger">derece yazmıyor</span>}
              {e.bolum && `, ${e.bolum}`}
              {e.tarih ? ` (${e.tarih.ham})` : <span className="bos-deger"> tarih yok</span>}
            </li>
          ))}
        </ul>
      )}

      <h4>Diller</h4>
      {k.diller.length === 0 ? (
        <p className="bos-deger">Dil bulunamadı.</p>
      ) : (
        <ul className="isler">
          {k.diller.map(d => (
            <li key={d.dil}>
              {DIL_ADLARI[d.dil] ?? d.dil}: <strong>{d.seviye ?? 'seviye yok'}</strong>
              {d.eslemeNotu && <span className={`kaynak${d.belirsiz ? ' belirsiz' : ''}`}>{d.eslemeNotu}</span>}
            </li>
          ))}
        </ul>
      )}

      <h4>Diğer</h4>
      <dl className="kayit">
        <dt>Beceriler</dt>
        <dd>{k.beceriler.length ? k.beceriler.join(', ') : <span className="bos-deger">bulunamadı</span>}</dd>
        <dt>Ehliyet</dt>
        <dd><Deger alan={k.ehliyet} goster={v => `${v.sinif} sınıfı`} /></dd>
        <dt>Askerlik</dt>
        <dd><Deger alan={k.askerlik} goster={v => ASKERLIK_ADLARI[v]} /></dd>
      </dl>

      <h4>Bölümler</h4>
      <ul className="bolumler">
        {k.bolumler.map((b, i) => (
          <li key={i} className={b.satirlar.length === 0 && b.tur !== 'baslangic' ? 'uyarili' : undefined}>
            {b.baslik ?? BOLUM_ADLARI[b.tur]}: {b.satirlar.length} satır
            {b.satirlar.length === 0 && b.tur !== 'baslangic' && ' (boş; başlıklar art arda okunmuş olabilir)'}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AdayKaydiEkrani() {
  const s = useSonuclar();
  const [satirGoster, setSatirGoster] = useState(false);
  if (!s.kayitlar) return <BosDurum mesaj="Aday kaydını görmek için önce bir CV yükle." />;
  const kayitlar: AdayKaydi[] = [s.kayitlar.basit, ...(satirGoster && s.kayitlar.satir ? [s.kayitlar.satir] : []), s.kayitlar.akilli];
  const okuyucular: Okuyucu[] = kayitlar.map(k => k.okuyucu);
  return (
    <section className="ekran genis">
      <h2>Aday kaydı</h2>
      <p className="giris">
        ATS okuduğu metni bölümlere ayırır ve veritabanına bir aday kaydı yazar. Her okuyucu kendi kaydını çıkarır; yan yana bakınca aynı CV'nin
        nasıl farklı kaydedilebildiği görülür.
      </p>
      {s.kayitlar.satir && (
        <label className="secenek">
          <input type="checkbox" checked={satirGoster} onChange={e => setSatirGoster(e.target.checked)} /> Satır okuyucunun kaydını da göster
        </label>
      )}
      <div className={`kayit-izgara sutun-${okuyucular.length}`}>
        {kayitlar.map(k => (
          <KayitSutunu key={k.okuyucu} k={k} />
        ))}
      </div>
      <PerdeArkasi>
        <p>
          Şirketin ATS'si CV'den isim, iletişim, işler ve eğitim gibi alanları doldurur; İK çoğu zaman bu alanlara ve aramalara bakar. Alanlar
          yanlış dolarsa (isim yerine bir bölüm başlığı, boş deneyim) CV'n aramalarda çıkmayabilir ya da özensiz görünebilir.
        </p>
      </PerdeArkasi>
    </section>
  );
}
