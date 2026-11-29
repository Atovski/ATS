import { useState, type ComponentType } from 'react';
import { depo, useDepo, useSonuclar } from './uygulamaDeposu';
import type { EkranAdi } from './depo';
import type { KapiDurumu } from '../motor/tipler';
import { DurumRozeti } from './bilesenler/ortak';
import { Girdiler } from './ekranlar/Girdiler';
import { MakineninGozu } from './ekranlar/MakineninGozu';
import { AdayKaydiEkrani } from './ekranlar/AdayKaydiEkrani';
import { Rapor } from './ekranlar/Rapor';
import { Kapi1Ekrani } from './ekranlar/Kapi1Ekrani';
import { Kapi3Ekrani } from './ekranlar/Kapi3Ekrani';
import { IlanAnalizi } from './ekranlar/IlanAnalizi';
import { Bilgiler } from './ekranlar/Bilgiler';
import { Ats101 } from './ekranlar/Ats101';

function Hazirlaniyor() {
  return (
    <section className="ekran">
      <p className="soluk">Bu ekran hazırlanıyor.</p>
    </section>
  );
}

export const EKRAN_ICERIKLERI: Partial<Record<EkranAdi, ComponentType>> = {
  girdiler: Girdiler,
  'makinenin-gozu': MakineninGozu,
  'aday-kaydi': AdayKaydiEkrani,
  rapor: Rapor,
  kapi1: Kapi1Ekrani,
  kapi3: Kapi3Ekrani,
  ilan: IlanAnalizi,
  bilgiler: Bilgiler,
  ats101: Ats101,
};

interface GezintiOgesi {
  id?: EkranAdi;
  ust?: string;
  ad: string;
  kapi?: 1 | 2 | 3 | 4;
}

const BASVURU: GezintiOgesi[] = [
  { id: 'girdiler', ad: 'Girdiler' },
  { id: 'kapi1', ust: 'Kapı 1', ad: 'Eleme soruları', kapi: 1 },
  { ust: 'Kapı 2', ad: 'Başvuran listesi', kapi: 2 },
  { id: 'kapi3', ust: 'Kapı 3', ad: 'CV açılır', kapi: 3 },
  { ust: 'Kapı 4', ad: 'İlk bakış', kapi: 4 },
  { id: 'rapor', ad: 'Rapor' },
];

const ICERI_BAK: GezintiOgesi[] = [
  { id: 'makinenin-gozu', ad: 'Makinenin gözü' },
  { id: 'aday-kaydi', ad: 'Aday kaydı' },
  { id: 'ilan', ad: 'İlan analizi' },
  { id: 'bilgiler', ad: 'Bilgilerin' },
  { id: 'ats101', ad: 'ATS 101' },
];

function GezintiDugmesi({ oge, secili, durum }: { oge: GezintiOgesi; secili: boolean; durum?: KapiDurumu }) {
  const etkin = !!oge.id;
  return (
    <li className={`gezinti-ogesi${oge.kapi ? ' kapi' : ''}`}>
      <button
        type="button"
        className={secili ? 'secili' : undefined}
        aria-current={secili ? 'page' : undefined}
        disabled={!etkin}
        onClick={() => oge.id && depo.getState().ekranSec(oge.id)}
      >
        {oge.ust && <span className="gezinti-ust">{oge.ust}</span>}
        <span className="gezinti-ad">{oge.ad}</span>
        {oge.kapi && durum && <DurumRozeti durum={durum} kisa />}
        {!etkin && <span className="gezinti-not">2. aşamada</span>}
      </button>
    </li>
  );
}

function GizlilikNotu() {
  const [acik, setAcik] = useState(false);
  return (
    <div className="gizlilik">
      <button type="button" className="gizlilik-notu" aria-expanded={acik} onClick={() => setAcik(!acik)}>
        CV'n bu cihazdan çıkmaz
      </button>
      {acik && (
        <p className="gizlilik-aciklama">
          Her şey tarayıcında çalışır; sunucu yok, analitik yok. Doğrulamak için tarayıcıda F12 ile geliştirici araçlarını aç, Ağ (Network)
          sekmesine bak: CV yüklerken dışarıya hiçbir istek gitmez. Veriler yalnızca bu tarayıcıda saklanır.
        </p>
      )}
    </div>
  );
}

function VerileriSil() {
  const [soruyor, setSoruyor] = useState(false);
  if (!soruyor) {
    return (
      <button type="button" className="dugme sessiz" onClick={() => setSoruyor(true)}>
        Tüm verilerimi sil
      </button>
    );
  }
  return (
    <span className="silme-onayi">
      CV, ilan ve bilgilerin bu tarayıcıdan silinsin mi?{' '}
      <button
        type="button"
        className="dugme tehlike"
        onClick={() => {
          void depo.getState().hepsiniSil();
          setSoruyor(false);
        }}
      >
        Evet, sil
      </button>{' '}
      <button type="button" className="dugme sessiz" onClick={() => setSoruyor(false)}>
        Vazgeç
      </button>
    </span>
  );
}

export function Uygulama() {
  const ekran = useDepo(d => d.ekran);
  const s = useSonuclar();
  const Icerik = EKRAN_ICERIKLERI[ekran] ?? Hazirlaniyor;
  const kapiDurumu = (no: 1 | 2 | 3 | 4) => s.rapor?.kapilar.find(k => k.no === no)?.durum;

  return (
    <div className="kabuk">
      <header className="ust">
        <div className="marka">
          <h1>ATS Röntgeni</h1>
          <p className="alt-baslik">Başvurunun arka planda geçtiği adımları tek tek gösteren eğitici bir simülatör</p>
        </div>
        <div className="ust-eylemler">
          <GizlilikNotu />
          <VerileriSil />
        </div>
      </header>
      <div className="govde">
        <nav className="gezinti" aria-label="Ekranlar">
          <p className="gezinti-baslik">Başvurunun yolu</p>
          <ol className="yol">
            {BASVURU.map(o => (
              <GezintiDugmesi key={o.ad} oge={o} secili={o.id === ekran} durum={o.kapi ? kapiDurumu(o.kapi) : undefined} />
            ))}
          </ol>
          <p className="gezinti-baslik">İçeri bak</p>
          <ul className="iceri">
            {ICERI_BAK.map(o => (
              <GezintiDugmesi key={o.ad} oge={o} secili={o.id === ekran} />
            ))}
          </ul>
        </nav>
        <main className="icerik">
          <Icerik />
        </main>
      </div>
    </div>
  );
}
