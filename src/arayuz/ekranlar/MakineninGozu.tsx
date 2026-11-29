import { useEffect, useRef, useState } from 'react';
import type { Okuyucu } from '../../motor/tipler';
import { depo, useDepo } from '../uygulamaDeposu';
import { BosDurum, PerdeArkasi, UyariKutusu } from '../bilesenler/ortak';
import { PdfSayfasi } from '../bilesenler/PdfSayfasi';

const SEKMELER_PDF: { id: Okuyucu; ad: string; aciklama: string }[] = [
  { id: 'basit', ad: 'Basit okuyucu', aciklama: 'Metni dosyada yazıldığı sırayla birleştirir, konuma bakmaz. Apache Tika ya da PDFBox\'ın varsayılan ayarı gibi.' },
  { id: 'satir', ad: 'Satır okuyucu', aciklama: 'Yukarıdan aşağı, soldan sağa dizer; aynı hizadakileri tek satır yapar. İki sütunlu CV\'de sütunları satır satır karıştırır.' },
  { id: 'akilli', ad: 'Akıllı okuyucu', aciklama: 'Sütun boşluklarını bulur, her sütunu ayrı okur. Modern ticari okuyucular gibi.' },
];

const SEKMELER_DOCX: { id: Okuyucu; ad: string; aciklama: string }[] = [
  { id: 'basit', ad: 'Basit okuma', aciklama: 'Sadece ana metni okur; üst/alt bilgi ve metin kutuları dışarıda kalır.' },
  { id: 'akilli', ad: 'Tam okuma', aciklama: 'Belgenin bütün XML\'ini okur: üst/alt bilgi, metin kutuları, tablolar dahil.' },
];

export function MakineninGozu() {
  const cv = useDepo(d => d.cvOkuma);
  const dosya = useDepo(d => d.cvDosyasi);
  const secilenOkuyucu = useDepo(d => d.seciliOkuyucu);
  const [secili, setSecili] = useState<number | null>(null);
  const [sayfa, setSayfa] = useState(1);
  const listeRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (secili === null) return;
    listeRef.current?.querySelector(`[data-no="${secili}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [secili]);

  if (!cv || !dosya) return <BosDurum mesaj="Makinenin gözüyle bakmak için önce bir CV yükle." />;

  const sekmeler = cv.tur === 'pdf' ? SEKMELER_PDF : SEKMELER_DOCX;
  const okuyucu: Okuyucu = cv.okumalar[secilenOkuyucu] ? secilenOkuyucu : 'akilli';
  const okuma = cv.okumalar[okuyucu]!;
  const uyarilar = cv.uyarilar.filter(u => !u.okuyucu || u.okuyucu === okuyucu);
  const sayfaSayisi = cv.belge?.sayfalar.length ?? 1;

  return (
    <section className="ekran genis">
      <h2>Makinenin gözü</h2>
      <p className="giris">
        Bir ATS CV'ni senin gördüğün gibi görmez; dosyanın içindeki metni bir okuyucuyla (parser) çıkarır. Aynı dosyadan üç farklı okuma
        çıkabilir. Numaralar, okuyucunun satırları hangi sırayla okuduğunu gösterir.
      </p>

      <div className="sekmeler" role="tablist" aria-label="Okuyucu">
        {sekmeler.map(s => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={okuyucu === s.id}
            className={okuyucu === s.id ? 'sekme secili' : 'sekme'}
            onClick={() => {
              depo.getState().okuyucuSec(s.id);
              setSecili(null);
            }}
          >
            {s.ad}
          </button>
        ))}
      </div>
      <p className="soluk">{sekmeler.find(s => s.id === okuyucu)?.aciklama}</p>

      {uyarilar.length > 0 ? (
        <div className="uyarilar">
          {uyarilar.map((u, i) => (
            <UyariKutusu key={`${u.kod}-${i}`} uyari={u} />
          ))}
        </div>
      ) : (
        <p className="iyi-haber">Bu okuyucuda metin katmanı sorunu bulunmadı.</p>
      )}

      <div className={cv.tur === 'pdf' ? 'goz-izgara' : ''}>
        {cv.tur === 'pdf' && (
          <div className="film">
            {sayfaSayisi > 1 && (
              <div className="sayfa-secici">
                {Array.from({ length: sayfaSayisi }, (_, i) => (
                  <button key={i} type="button" className={sayfa === i + 1 ? 'secili' : undefined} onClick={() => setSayfa(i + 1)}>
                    {i + 1}. sayfa
                  </button>
                ))}
              </div>
            )}
            <PdfSayfasi veri={dosya.veri} sayfa={sayfa} satirlar={okuma.satirlar.filter(s => s.sayfa === sayfa)} secili={secili} onSec={setSecili} />
          </div>
        )}
        <div className="okunan-metin">
          <h3>Okuyucunun gördüğü metin</h3>
          <ol ref={listeRef} className="okunan-satirlar">
            {okuma.satirlar.map(s => (
              <li key={s.no} data-no={s.no}>
                <button type="button" className={secili === s.no ? 'secili' : undefined} onClick={() => setSecili(s.no)}>
                  <span className="okuma-sirasi">{s.no}</span>
                  <span>{s.metin}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <PerdeArkasi>
        <p>
          Şirketlerin ATS'leri (Workday, Greenhouse, Lever, Taleo gibi) CV'yi kendi okuyucularıyla metne çevirir ve alanlara ayırır. Eski ya da
          ucuz okuyucular metni dosyadaki sırayla alır; tasarım araçlarında (Canva gibi) bu sıra görünüşten çok farklı olabilir. Modern
          okuyucular sayfa düzenini anlamaya çalışır ama her zaman başaramaz.
        </p>
        <p>
          Beyaz yazıyla gizlenmiş kelimeler işe yaramaz: makine o metni görür, İK da ATS'deki metin görünümünde görür. Bu araç gizli metni de
          okunan metinde gösterir.
        </p>
        <p className="soluk">Bu ekrandaki okuma gerçek bir PDF metin çıkarıcıyla (pdf.js) yapılır; üç okuyucunun kuralları bu uygulamaya aittir.</p>
      </PerdeArkasi>
    </section>
  );
}
