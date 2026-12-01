// Küçük ortak bileşenler: etiket ve durum rozetleri, uyarı kutusu, perde arkası paneli, boş durum.
import type { ReactNode } from 'react';
import type { Etiket, KapiDurumu, SoruDurumu, Uyari } from '../../motor/tipler';
import { OKUYUCU_ADLARI } from '../../veri/metinler';
import { depo } from '../uygulamaDeposu';
import type { EkranAdi } from '../depo';

const ETIKETLER: Record<Etiket, { ad: string; aciklama: string }> = {
  gercek: { ad: 'gerçek', aciklama: "CV'nden okunan metin ya da ilandaki şart; uydurma yok." },
  simulasyon: { ad: 'simülasyon', aciklama: 'Hayali havuzla hesaplanan bir tahmin.' },
  varsayim: { ad: 'varsayım', aciklama: 'Gerçek değeri bilinmeyen, açıkça seçilmiş bir sayı ya da eşleme.' },
};

export function EtiketRozeti({ etiket }: { etiket: Etiket }) {
  return (
    <span className={`etiket etiket-${etiket}`} title={ETIKETLER[etiket].aciklama}>
      {ETIKETLER[etiket].ad}
    </span>
  );
}

const DURUMLAR: Record<KapiDurumu | SoruDurumu, { simge: string; ad: string; sinif: string }> = {
  gecti: { simge: '✓', ad: 'Geçti', sinif: 'gecti' },
  elendi: { simge: '✕', ad: 'Elendin', sinif: 'takildi' },
  takildi: { simge: '✕', ad: 'Takıldı', sinif: 'takildi' },
  risk: { simge: '!', ad: 'Risk', sinif: 'eksik' },
  'bilgi-eksik': { simge: '?', ad: 'Bilgi eksik', sinif: 'eksik' },
  belirsiz: { simge: '!', ad: 'Belirsiz', sinif: 'eksik' },
  yakinda: { simge: '…', ad: '2. aşamada', sinif: 'yakinda' },
};

export function DurumRozeti({ durum, kisa = false }: { durum: KapiDurumu | SoruDurumu; kisa?: boolean }) {
  const d = DURUMLAR[durum];
  return (
    <span className={`durum durum-${d.sinif}`}>
      <span aria-hidden="true">{d.simge}</span>
      {!kisa && ` ${d.ad}`}
      {kisa && <span className="gorunmez"> {d.ad}</span>}
    </span>
  );
}

export function UyariKutusu({ uyari }: { uyari: Uyari }) {
  return (
    <div className={`uyari uyari-${uyari.onem}`}>
      <p className="uyari-baslik">
        <strong>{uyari.baslik}</strong>
        {uyari.okuyucu && <span className="soluk"> · {OKUYUCU_ADLARI[uyari.okuyucu]}</span>}
      </p>
      <p>{uyari.ne}</p>
      {uyari.ornekler.length > 0 && (
        <ul className="ornekler">
          {uyari.ornekler.map((o, i) => (
            <li key={i}>
              <code>{o}</code>
            </li>
          ))}
        </ul>
      )}
      <p className="soluk">
        <strong>Neden önemli:</strong> {uyari.neden}
      </p>
      <p>
        <strong>Ne yapmalı:</strong> {uyari.oneri}
      </p>
    </div>
  );
}

export function PerdeArkasi({ children }: { children: ReactNode }) {
  return (
    <details className="perde">
      <summary>Perde arkası: gerçek sistemler burada ne yapar?</summary>
      <div className="perde-icerik">{children}</div>
    </details>
  );
}

export function EkranaGit({ ekran, children, birincil = false }: { ekran: EkranAdi; children: ReactNode; birincil?: boolean }) {
  return (
    <button type="button" className={birincil ? 'dugme birincil' : 'dugme'} onClick={() => depo.getState().ekranSec(ekran)}>
      {children}
    </button>
  );
}

export function BosDurum({ mesaj }: { mesaj: string }) {
  return (
    <div className="bos-durum">
      <p>{mesaj}</p>
      <EkranaGit ekran="girdiler" birincil>
        CV'ni ve ilanı ekle
      </EkranaGit>
    </div>
  );
}
