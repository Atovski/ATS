import { useState, type ReactNode } from 'react';
import type { AdayBilgileri, AskerlikDurumu, CefrSeviye, EgitimDerecesi } from '../../motor/tipler';
import { alanAnahtari, ASKERLIK_ADLARI, isAnahtari } from '../../motor/bilgiler';
import { depo, useDepo, useSonuclar } from '../uygulamaDeposu';
import { BosDurum, EkranaGit } from '../bilesenler/ortak';
import { DERECE_ADLARI, DERECE_SIRASI } from '../../veri/egitim';
import { DIL_ADLARI, SEVIYE_SIRASI } from '../../veri/dilSeviyeleri';

const yil = (v: number | null) => (v === null ? 'bilinmiyor' : `${String(v).replace('.', ',')} yıl`);
const guncelle = (p: Partial<AdayBilgileri>) => depo.getState().bilgiGuncelle(p);

function Alan({ etiket, cv, children }: { etiket: string; cv?: string; children: ReactNode }) {
  return (
    <div className="form-alani">
      <span className="form-etiketi">{etiket}</span>
      <div className="form-girdi">{children}</div>
      {cv !== undefined && <span className="kaynak">CV'den: {cv}</span>}
    </div>
  );
}

function SayiGirdisi({ deger, ipucu, onDegis, etiket }: { deger: number | null | undefined; ipucu: string; onDegis: (v: number | null) => void; etiket: string }) {
  return (
    <input
      type="number"
      min={0}
      max={50}
      step={0.5}
      aria-label={etiket}
      value={deger ?? ''}
      placeholder={ipucu}
      onChange={e => onDegis(e.target.value === '' ? null : Number(e.target.value))}
    />
  );
}

function EvetHayir({ deger, onDegis, etiket }: { deger: boolean | null | undefined; onDegis: (v: boolean | null) => void; etiket: string }) {
  return (
    <select aria-label={etiket} value={deger === true ? 'evet' : deger === false ? 'hayir' : ''} onChange={e => onDegis(e.target.value === '' ? null : e.target.value === 'evet')}>
      <option value="">seçilmedi</option>
      <option value="evet">evet</option>
      <option value="hayir">hayır</option>
    </select>
  );
}

export function Bilgiler() {
  const s = useSonuclar();
  const kb = useDepo(d => d.kullaniciBilgileri);
  const [yeniDil, setYeniDil] = useState('ingilizce');
  const [yeniSeviye, setYeniSeviye] = useState<CefrSeviye>('B2');
  if (!s.bilgiler || !s.cvBilgileri || !s.ilan || !s.kayitlar) return <BosDurum mesaj="Bu form CV'nden dolar; önce CV'ni ve ilanı ekle." />;
  const b = s.bilgiler.bilgiler;
  const cv = s.cvBilgileri;
  const ilan = s.ilan;
  const isler = s.kayitlar.akilli.isler;
  const istiyor = (tur: string) => ilan.sartlar.some(x => x.tur === tur);
  const deneyimSartlari = ilan.sartlar.filter(x => x.tur === 'deneyim').filter((x, i, a) => a.findIndex(y => alanAnahtari(y, ilan) === alanAnahtari(x, ilan)) === i);

  const askerlikAlani = (
    <Alan etiket="Askerlik durumu" cv={cv.askerlik ? ASKERLIK_ADLARI[cv.askerlik] : 'yazmıyor'}>
      <select aria-label="Askerlik durumu" value={kb.askerlik ?? ''} onChange={e => guncelle({ askerlik: (e.target.value || null) as AskerlikDurumu | null })}>
        <option value="">seçilmedi</option>
        {(Object.keys(ASKERLIK_ADLARI) as AskerlikDurumu[]).map(a => (
          <option key={a} value={a}>
            {ASKERLIK_ADLARI[a]}
          </option>
        ))}
      </select>
    </Alan>
  );

  return (
    <section className="ekran">
      <h2>Bilgilerin</h2>
      <p className="giris">
        LinkedIn eleme sorularını CV'den ayrı sorar; Kapı 1 bu cevapları kullanır. Form CV'nden okunanlarla dolar; doğru olmayanı düzelt. CV'den farklı
        cevaplar işaretlenir, çünkü formda "evet" deyip CV'de göstermemek Kapı 3'te sorun çıkarır. Bilgiler bütün ilanlar için saklanır.
      </p>

      {s.bilgiler.farklar.length > 0 && (
        <div className="panel uyumsuzluk">
          <h3>CV'den farklı cevapların</h3>
          <ul>
            {s.bilgiler.farklar.map((f, i) => (
              <li key={i}>{f.aciklama}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="panel">
        <h3>Deneyim</h3>
        <Alan etiket="Toplam deneyim (yıl)" cv={yil(cv.toplamDeneyimYil)}>
          <SayiGirdisi etiket="Toplam deneyim" deger={kb.toplamDeneyimYil} ipucu={cv.toplamDeneyimYil?.toString() ?? ''} onDegis={v => guncelle({ toplamDeneyimYil: v })} />
        </Alan>
        {deneyimSartlari.map(sart => {
          if (sart.tur !== 'deneyim') return null;
          const anahtar = alanAnahtari(sart, ilan);
          const kullanici = kb.alanDeneyimi?.[anahtar];
          const etkin = b.alanDeneyimi[anahtar];
          return (
            <fieldset key={anahtar} className="alan-deneyimi">
              <legend>
                {sart.deger.alan ? `"${sart.deger.alan}"` : 'İlgili alan'} deneyimi (ilan {sart.deger.minYil}+ yıl istiyor)
              </legend>
              <p className="soluk">Sayılan işler (yaptığın işe göre işaretle):</p>
              <ul className="is-secimi">
                {isler.map(is => {
                  const k = isAnahtari(is);
                  return (
                    <li key={k}>
                      <label>
                        <input
                          type="checkbox"
                          checked={!!etkin?.isSecimi[k]}
                          onChange={e =>
                            guncelle({
                              alanDeneyimi: { ...kb.alanDeneyimi, [anahtar]: { yil: kullanici?.yil ?? null, isSecimi: { ...(kullanici?.isSecimi ?? {}), [k]: e.target.checked } } },
                            })
                          }
                        />{' '}
                        {is.unvan}
                        {is.sirket && `, ${is.sirket}`} <span className="soluk">{is.tarih?.ham}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <Alan etiket="Yıl (elle)" cv={yil(cv.alanDeneyimi[anahtar]?.yil ?? null)}>
                <SayiGirdisi
                  etiket="Alan deneyimi yılı"
                  deger={kullanici?.yil}
                  ipucu={etkin?.yil?.toString() ?? ''}
                  onDegis={v => guncelle({ alanDeneyimi: { ...kb.alanDeneyimi, [anahtar]: { yil: v, isSecimi: kullanici?.isSecimi ?? {} } } })}
                />
              </Alan>
              <p>
                Kapı 1'de kullanılan: <strong>{yil(etkin?.yil ?? null)}</strong>
              </p>
            </fieldset>
          );
        })}
        <Alan etiket="Ekip yönetimi (yıl)" cv={yil(cv.yoneticilikYil)}>
          <SayiGirdisi etiket="Ekip yönetimi" deger={kb.yoneticilikYil} ipucu={cv.yoneticilikYil?.toString() ?? ''} onDegis={v => guncelle({ yoneticilikYil: v })} />
        </Alan>
        <Alan etiket="Ekip büyüklüğü" cv={cv.ekipBuyuklugu?.toString() ?? 'yazmıyor'}>
          <SayiGirdisi etiket="Ekip büyüklüğü" deger={kb.ekipBuyuklugu} ipucu="" onDegis={v => guncelle({ ekipBuyuklugu: v })} />
        </Alan>
      </div>

      <div className="panel">
        <h3>Eğitim ve diller</h3>
        <Alan etiket="En yüksek eğitim" cv={cv.egitim.derece ? DERECE_ADLARI[cv.egitim.derece] : 'derece yazmıyor'}>
          <select
            aria-label="En yüksek eğitim"
            value={kb.egitim?.derece ?? ''}
            onChange={e => guncelle({ egitim: e.target.value ? { ...b.egitim, derece: e.target.value as EgitimDerecesi } : undefined })}
          >
            <option value="">CV'deki gibi</option>
            {DERECE_SIRASI.map(d => (
              <option key={d} value={d}>
                {DERECE_ADLARI[d]}
              </option>
            ))}
          </select>{' '}
          <label>
            <input type="checkbox" checked={b.egitim.devamEdiyor} onChange={e => guncelle({ egitim: { ...b.egitim, devamEdiyor: e.target.checked } })} /> devam ediyor
          </label>
        </Alan>
        <div className="form-alani">
          <span className="form-etiketi">Diller</span>
          <div className="form-girdi">
            <ul className="dil-listesi">
              {b.diller.map((d, i) => (
                <li key={d.dil}>
                  {DIL_ADLARI[d.dil] ?? d.dil}{' '}
                  <select
                    aria-label={`${DIL_ADLARI[d.dil] ?? d.dil} seviyesi`}
                    value={d.seviye ?? ''}
                    onChange={e => guncelle({ diller: b.diller.map((x, j) => (j === i ? { ...x, seviye: (e.target.value || null) as CefrSeviye | null } : x)) })}
                  >
                    <option value="">bilinmiyor</option>
                    {SEVIYE_SIRASI.map(v => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>{' '}
                  <span className="kaynak satir-ici">CV'den: {cv.diller.find(x => x.dil === d.dil)?.seviye ?? 'yok'}</span>{' '}
                  <button type="button" className="dugme sessiz" onClick={() => guncelle({ diller: b.diller.filter((_, j) => j !== i) })}>
                    Çıkar
                  </button>
                </li>
              ))}
            </ul>
            <div className="satir-form">
              <select aria-label="Eklenecek dil" value={yeniDil} onChange={e => setYeniDil(e.target.value)}>
                {Object.entries(DIL_ADLARI).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <select aria-label="Eklenecek dilin seviyesi" value={yeniSeviye} onChange={e => setYeniSeviye(e.target.value as CefrSeviye)}>
                {SEVIYE_SIRASI.map(v => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
              <button type="button" className="dugme" onClick={() => guncelle({ diller: [...b.diller.filter(x => x.dil !== yeniDil), { dil: yeniDil, seviye: yeniSeviye }] })}>
                Dil ekle
              </button>
            </div>
            <p className="soluk">Seviyeler: A1–A2 başlangıç, B1 orta, B2 iyi, C1 ileri / akıcı, C2 anadil düzeyi.</p>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Konum ve çalışma düzeni</h3>
        <Alan etiket="Şehir" cv={cv.sehir ?? 'yazmıyor'}>
          <input type="text" aria-label="Şehir" value={kb.sehir ?? ''} placeholder={cv.sehir ?? ''} onChange={e => guncelle({ sehir: e.target.value || null })} />
        </Alan>
        <Alan etiket="Taşınmaya açık mısın?">
          <EvetHayir etiket="Taşınmaya açık" deger={kb.tasinmayaAcik} onDegis={v => guncelle({ tasinmayaAcik: v })} />
        </Alan>
        {ilan.sartlar.some(x => x.tur === 'calisma-duzeni' && x.deger.duzen === 'vardiya') && (
          <Alan etiket="Vardiyalı çalışabilir misin?">
            <EvetHayir etiket="Vardiyalı çalışma" deger={kb.vardiya} onDegis={v => guncelle({ vardiya: v })} />
          </Alan>
        )}
        {ilan.sartlar.some(x => x.tur === 'calisma-duzeni' && x.deger.duzen === 'hafta-sonu') && (
          <Alan etiket="Hafta sonu çalışabilir misin?">
            <EvetHayir etiket="Hafta sonu çalışma" deger={kb.haftaSonu} onDegis={v => guncelle({ haftaSonu: v })} />
          </Alan>
        )}
        {istiyor('askerlik') && askerlikAlani}
        <Alan etiket="Ehliyet sınıfı" cv={cv.ehliyet.sinif ?? 'yazmıyor'}>
          <input type="text" aria-label="Ehliyet sınıfı" value={kb.ehliyet?.sinif ?? ''} placeholder={cv.ehliyet.sinif ?? 'ör. B'} onChange={e => guncelle({ ehliyet: { sinif: e.target.value.toUpperCase() || null, aktif: b.ehliyet.aktif } })} />{' '}
          <label>
            aktif kullanıyor{' '}
            <EvetHayir etiket="Ehliyeti aktif kullanıyor" deger={kb.ehliyet?.aktif} onDegis={v => guncelle({ ehliyet: { sinif: kb.ehliyet?.sinif ?? null, aktif: v } })} />
          </label>
        </Alan>
      </div>

      <details className="panel">
        <summary>Diğer bilgiler</summary>
        {!istiyor('askerlik') && askerlikAlani}
        <Alan etiket="LinkedIn profil başlığı">
          <input type="text" aria-label="LinkedIn profil başlığı" value={kb.linkedinBasligi ?? ''} placeholder="ör. Customer Service Specialist | Zendesk, CRM" onChange={e => guncelle({ linkedinBasligi: e.target.value || null })} />
        </Alan>
        <Alan etiket="Başvurduğunda ilan kaç günlüktü?" cv={ilan.ust.yasGun === null ? 'ilanda yazmıyor' : `ilanda ${ilan.ust.yasGun} gün`}>
          <SayiGirdisi etiket="İlan yaşı" deger={kb.basvuruGunu} ipucu={ilan.ust.yasGun?.toString() ?? ''} onDegis={v => guncelle({ basvuruGunu: v })} />
        </Alan>
        <p className="soluk">Bu ikisi 2. aşamadaki başvuran listesi simülasyonunda kullanılacak.</p>
      </details>

      <div className="eylem-satiri">
        <EkranaGit ekran="kapi1" birincil>
          Kapı 1'e bak
        </EkranaGit>
        <button type="button" className="dugme sessiz" onClick={() => depo.setState({ kullaniciBilgileri: {} })}>
          Formdaki cevaplarımı sıfırla
        </button>
      </div>
    </section>
  );
}
