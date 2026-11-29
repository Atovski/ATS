import { useEffect, useState } from 'react';
import { depo, useDepo, useSonuclar } from '../uygulamaDeposu';
import type { OrnekCvDuzeni } from '../depo';
import { ORNEK_ILANLAR } from '../../veri/ornekIlanlar';
import { EkranaGit } from '../bilesenler/ortak';

const DUZENLER: { id: OrnekCvDuzeni; ad: string }[] = [
  { id: 'canva-benzeri', ad: 'Canva benzeri CV (dosya sırası ters)' },
  { id: 'iki-sutun', ad: 'İki sütunlu CV' },
  { id: 'tek-sutun', ad: 'Tek sütunlu temiz CV' },
];

export function Girdiler() {
  const cvDosyasi = useDepo(d => d.cvDosyasi);
  const cvOkuma = useDepo(d => d.cvOkuma);
  const cvHata = useDepo(d => d.cvHata);
  const cvOkunuyor = useDepo(d => d.cvOkunuyor);
  const ilanMetni = useDepo(d => d.ilanMetni);
  const s = useSonuclar();
  const [duzen, setDuzen] = useState<OrnekCvDuzeni>('canva-benzeri');
  const [ilanId, setIlanId] = useState(ORNEK_ILANLAR[0].id);
  const [surukleniyor, setSurukleniyor] = useState(false);
  const [taslak, setTaslak] = useState(ilanMetni);

  // Yazarken her tuşta yeniden hesaplamasın diye ilan metni kısa bir beklemeden sonra kaydedilir.
  useEffect(() => setTaslak(ilanMetni), [ilanMetni]);
  useEffect(() => {
    if (taslak === ilanMetni) return;
    const zamanlayici = setTimeout(() => depo.getState().ilanAyarla(taslak), 400);
    return () => clearTimeout(zamanlayici);
  }, [taslak, ilanMetni]);

  const dosyaYukle = async (dosya: File | undefined) => {
    if (dosya) await depo.getState().cvYukle(dosya.name, new Uint8Array(await dosya.arrayBuffer()));
  };

  const olmazsaSayisi = s.ilan?.sartlar.filter(x => x.guc === 'olmazsa-olmaz').length ?? 0;
  const uyariSayisi = cvOkuma?.uyarilar.filter(u => u.onem !== 'bilgi').length ?? 0;

  return (
    <section className="ekran">
      <h2>Başvurunu ekle</h2>
      <p className="giris">
        CV'ni yükle, LinkedIn'deki ilanı yapıştır. Araç başvurunu bir ATS'nin ve LinkedIn'in yaptığı adımlardan geçirir; her adımda ne
        olduğunu ve nedenini gösterir.
      </p>

      <div className="ornek-kutusu">
        <p>Kendi CV'n olmadan denemek istersen hayali bir aday ve ilanla başla:</p>
        <div className="ornek-secimleri">
          <label>
            <span className="gorunmez">Örnek CV</span>
            <select value={duzen} onChange={e => setDuzen(e.target.value as OrnekCvDuzeni)}>
              {DUZENLER.map(d => (
                <option key={d.id} value={d.id}>
                  {d.ad}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="gorunmez">Örnek ilan</span>
            <select value={ilanId} onChange={e => setIlanId(e.target.value)}>
              {ORNEK_ILANLAR.map(i => (
                <option key={i.id} value={i.id}>
                  {i.ad}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="dugme" onClick={() => void depo.getState().ornekYukle(duzen, ilanId)}>
            Örnekle dene
          </button>
        </div>
      </div>

      <div className="iki-sutun">
        <div className="panel">
          <h3>CV</h3>
          <label
            className={`birak-alani${surukleniyor ? ' aktif' : ''}`}
            onDragOver={e => {
              e.preventDefault();
              setSurukleniyor(true);
            }}
            onDragLeave={() => setSurukleniyor(false)}
            onDrop={e => {
              e.preventDefault();
              setSurukleniyor(false);
              void dosyaYukle(e.dataTransfer.files[0]);
            }}
          >
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={e => void dosyaYukle(e.target.files?.[0])}
            />
            <span>
              PDF ya da DOCX dosyanı buraya bırak ya da <span className="baglanti">bilgisayarından seç</span>
            </span>
          </label>
          {cvOkunuyor && <p className="soluk">CV okunuyor…</p>}
          {cvHata && (
            <p className="hata" role="alert">
              {cvHata}
            </p>
          )}
          {cvDosyasi && cvOkuma && !cvOkunuyor && (
            <div className="okundu">
              <p>
                <strong>{cvDosyasi.ad}</strong> okundu: {cvOkuma.tur === 'pdf' ? `${cvOkuma.okumalar.akilli.sayfaSayisi} sayfa PDF` : 'DOCX'},{' '}
                {uyariSayisi > 0 ? `${uyariSayisi} okuma uyarısı var.` : 'okuma uyarısı yok.'}
              </p>
              <EkranaGit ekran="makinenin-gozu">Makinenin gözüyle bak</EkranaGit>
            </div>
          )}
        </div>

        <div className="panel">
          <h3>İlan</h3>
          <label className="gorunmez" htmlFor="ilan-metni">
            İlan metni
          </label>
          <textarea
            id="ilan-metni"
            value={taslak}
            onChange={e => setTaslak(e.target.value)}
            rows={14}
            placeholder="LinkedIn'de ilan sayfasını aç, sayfanın tamamını seç (Ctrl+A), kopyala ve buraya yapıştır. Başka sitelerden düz metin de olur."
          />
          {s.ilan && (
            <p className="soluk">
              Bulunan ilan: <strong>{s.ilan.ust.unvan ?? 'unvan bulunamadı'}</strong>
              {s.ilan.ust.sirket ? `, ${s.ilan.ust.sirket}` : ''}. {olmazsaSayisi} olmazsa olmaz şart, {s.ilan.kelimeler.length} anahtar kelime.
            </p>
          )}
        </div>
      </div>

      <div className="eylem-satiri">
        <button type="button" className="dugme birincil" disabled={!s.rapor} onClick={() => depo.getState().ekranSec('rapor')}>
          Raporu gör
        </button>
        {!s.rapor && <span className="soluk">Rapor için hem CV hem ilan gerekli.</span>}
      </div>
    </section>
  );
}
