import { useState } from 'react';
import type { BasvuruSayisi, CefrSeviye, EgitimDerecesi, IlanDuzeltmeleri, Sart, SartGucu } from '../../motor/tipler';
import { depo, useDepo, useSonuclar } from '../uygulamaDeposu';
import { BosDurum, EtiketRozeti, PerdeArkasi } from '../bilesenler/ortak';
import { TUR_ADLARI } from '../../motor/ilan/sartlar';
import { BOS_DUZELTME } from '../../motor/ilan/analiz';
import { DERECE_ADLARI, DERECE_SIRASI } from '../../veri/egitim';
import { DIL_ADLARI, SEVIYE_SIRASI } from '../../veri/dilSeviyeleri';
import { ROL_AILESI_ADLARI } from '../../veri/rolAileleri';

const MODEL_ADLARI = { ofiste: 'Ofiste', hibrit: 'Hibrit', uzaktan: 'Uzaktan' } as const;

function basvuruYaz(b: BasvuruSayisi): string {
  if (!b) return 'yazmıyor';
  if (b.tur === 'kesin') return `${b.sayi} kişi`;
  if (b.tur === 'fazla') return `${b.alt} kişiden fazla`;
  return `${b.ust} kişiden az`;
}

export function sartDegeri(s: Sart): string {
  switch (s.tur) {
    case 'deneyim':
      return `${s.deger.minYil}+ yıl${s.deger.alan ? `, "${s.deger.alan}"` : s.deger.alanHam ? `, "${s.deger.alanHam}"` : ''}`;
    case 'yoneticilik':
      return s.deger.minYil ? `${s.deger.minYil}+ yıl ekip yönetimi` : 'ekip yönetimi deneyimi';
    case 'egitim':
      return `${DERECE_ADLARI[s.deger.derece]} ya da üstü`;
    case 'dil':
      return `${DIL_ADLARI[s.deger.dil] ?? s.deger.dil} ${s.deger.seviye}${s.deger.seviyeVarsayildi ? ' (seviye yazmıyor, varsayım)' : ''}`;
    case 'askerlik':
      return s.deger.tecilKabul ? 'tamamlanmış, muaf ya da tecilli' : 'tamamlanmış ya da muaf';
    case 'ehliyet':
      return `${s.deger.sinif} sınıfı ehliyet`;
    case 'konum':
      return s.deger.sehir ?? 'ilandaki konum';
    case 'calisma-duzeni':
      return s.deger.duzen === 'vardiya' ? 'vardiyalı çalışma' : 'hafta sonu çalışma';
    default:
      return s.deger.terim;
  }
}

function duzelt(p: Partial<IlanDuzeltmeleri>) {
  depo.getState().duzeltmeGuncelle(p);
}

function sartiDegistir(s: Sart, degisiklik: Partial<Pick<Sart, 'guc' | 'deger'>>) {
  const d = depo.getState().ilanDuzeltmeleri;
  if (s.id.startsWith('kullanici-')) {
    duzelt({ eklenenSartlar: d.eklenenSartlar.map(x => (x.id === s.id ? ({ ...x, ...degisiklik } as Sart) : x)) });
  } else {
    duzelt({ degisenSartlar: { ...d.degisenSartlar, [s.id]: { ...d.degisenSartlar[s.id], ...degisiklik } } });
  }
}

function sartiSil(s: Sart) {
  const d = depo.getState().ilanDuzeltmeleri;
  if (s.id.startsWith('kullanici-')) duzelt({ eklenenSartlar: d.eklenenSartlar.filter(x => x.id !== s.id) });
  else duzelt({ silinenSartlar: [...d.silinenSartlar, s.id] });
}

function DegerDuzenleyici({ s }: { s: Sart }) {
  if (s.tur === 'deneyim' || s.tur === 'yoneticilik') {
    return (
      <label className="kucuk-alan">
        Yıl{' '}
        <input
          type="number"
          min={0}
          max={30}
          value={s.deger.minYil ?? ''}
          onChange={e => {
            const minYil = e.target.value === '' ? null : Number(e.target.value);
            if (s.tur === 'deneyim' && minYil !== null) sartiDegistir(s, { deger: { ...s.deger, minYil } });
            if (s.tur === 'yoneticilik') sartiDegistir(s, { deger: { minYil } });
          }}
        />
      </label>
    );
  }
  if (s.tur === 'egitim') {
    return (
      <select aria-label="Derece" value={s.deger.derece} onChange={e => sartiDegistir(s, { deger: { derece: e.target.value as EgitimDerecesi } })}>
        {DERECE_SIRASI.map(d => (
          <option key={d} value={d}>
            {DERECE_ADLARI[d]}
          </option>
        ))}
      </select>
    );
  }
  if (s.tur === 'dil') {
    return (
      <select aria-label="Seviye" value={s.deger.seviye} onChange={e => sartiDegistir(s, { deger: { ...s.deger, seviye: e.target.value as CefrSeviye, seviyeVarsayildi: false } })}>
        {SEVIYE_SIRASI.map(v => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    );
  }
  return null;
}

type YeniTur = 'deneyim' | 'yoneticilik' | 'egitim' | 'dil' | 'askerlik' | 'ehliyet' | 'konum' | 'calisma-duzeni' | 'beceri';

function SartEkle() {
  const [tur, setTur] = useState<YeniTur>('deneyim');
  const [guc, setGuc] = useState<SartGucu>('olmazsa-olmaz');
  const [yil, setYil] = useState(2);
  const [metin, setMetin] = useState('');
  const [derece, setDerece] = useState<EgitimDerecesi>('lisans');
  const [dil, setDil] = useState('ingilizce');
  const [seviye, setSeviye] = useState<CefrSeviye>('B2');
  const [duzen, setDuzen] = useState<'vardiya' | 'hafta-sonu'>('vardiya');

  const ekle = () => {
    const ortak = { id: `kullanici-${Date.now().toString(36)}`, guc, kaynakCumle: 'Senin eklediğin şart', kural: 'kullanıcı ekledi', kullaniciDuzeltti: true };
    const yeni: Sart =
      tur === 'deneyim' ? { ...ortak, tur, deger: { minYil: yil, alan: metin.trim() || null, alanHam: null } }
      : tur === 'yoneticilik' ? { ...ortak, tur, deger: { minYil: yil } }
      : tur === 'egitim' ? { ...ortak, tur, deger: { derece } }
      : tur === 'dil' ? { ...ortak, tur, deger: { dil, seviye, seviyeVarsayildi: false } }
      : tur === 'askerlik' ? { ...ortak, tur, deger: { tecilKabul: false } }
      : tur === 'ehliyet' ? { ...ortak, tur, deger: { sinif: metin.trim().toUpperCase() || 'B' } }
      : tur === 'konum' ? { ...ortak, tur, deger: { sehir: metin.trim() || null } }
      : tur === 'calisma-duzeni' ? { ...ortak, tur, deger: { duzen } }
      : { ...ortak, tur: 'beceri', deger: { terim: metin.trim() } };
    if (tur === 'beceri' && !metin.trim()) return;
    duzelt({ eklenenSartlar: [...depo.getState().ilanDuzeltmeleri.eklenenSartlar, yeni] });
    setMetin('');
  };

  return (
    <div className="sart-ekle">
      <h4>Şart ekle</h4>
      <div className="satir-form">
        <select aria-label="Şart türü" value={tur} onChange={e => setTur(e.target.value as YeniTur)}>
          {(['deneyim', 'yoneticilik', 'egitim', 'dil', 'askerlik', 'ehliyet', 'konum', 'calisma-duzeni', 'beceri'] as YeniTur[]).map(t => (
            <option key={t} value={t}>
              {TUR_ADLARI[t]}
            </option>
          ))}
        </select>
        {(tur === 'deneyim' || tur === 'yoneticilik') && (
          <label className="kucuk-alan">
            Yıl <input type="number" min={0} max={30} value={yil} onChange={e => setYil(Number(e.target.value))} />
          </label>
        )}
        {(tur === 'deneyim' || tur === 'beceri' || tur === 'konum' || tur === 'ehliyet') && (
          <input
            type="text"
            aria-label="Değer"
            placeholder={tur === 'deneyim' ? 'alan (ör. customer service)' : tur === 'beceri' ? 'beceri (ör. Freshdesk)' : tur === 'konum' ? 'şehir' : 'sınıf (ör. B)'}
            value={metin}
            onChange={e => setMetin(e.target.value)}
          />
        )}
        {tur === 'egitim' && (
          <select aria-label="Derece" value={derece} onChange={e => setDerece(e.target.value as EgitimDerecesi)}>
            {DERECE_SIRASI.map(d => (
              <option key={d} value={d}>
                {DERECE_ADLARI[d]}
              </option>
            ))}
          </select>
        )}
        {tur === 'dil' && (
          <>
            <select aria-label="Dil" value={dil} onChange={e => setDil(e.target.value)}>
              {Object.entries(DIL_ADLARI).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select aria-label="Seviye" value={seviye} onChange={e => setSeviye(e.target.value as CefrSeviye)}>
              {SEVIYE_SIRASI.map(v => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </>
        )}
        {tur === 'calisma-duzeni' && (
          <select aria-label="Çalışma düzeni" value={duzen} onChange={e => setDuzen(e.target.value as 'vardiya' | 'hafta-sonu')}>
            <option value="vardiya">vardiyalı</option>
            <option value="hafta-sonu">hafta sonu</option>
          </select>
        )}
        <select aria-label="Güç" value={guc} onChange={e => setGuc(e.target.value as SartGucu)}>
          <option value="olmazsa-olmaz">olmazsa olmaz</option>
          <option value="arti">artı</option>
        </select>
        <button type="button" className="dugme" onClick={ekle}>
          Ekle
        </button>
      </div>
    </div>
  );
}

function Kelimeler() {
  const s = useSonuclar();
  const [yeni, setYeni] = useState('');
  if (!s.ilan) return null;
  const d = depo.getState().ilanDuzeltmeleri;
  const ekle = (terim: string) => {
    if (!terim.trim()) return;
    const g = depo.getState().ilanDuzeltmeleri;
    duzelt({ eklenenKelimeler: [...g.eklenenKelimeler, terim.trim()], silinenKelimeler: g.silinenKelimeler.filter(x => x !== terim.trim()) });
  };
  return (
    <div className="panel">
      <h3>Anahtar kelimeler</h3>
      <p className="soluk">Kapı 3'te CV'nde aranır. ×2: şart cümlesinden ya da unvandan geldi, iki kat ağırlıklı.</p>
      <ul className="cipler">
        {s.ilan.kelimeler.map(k => (
          <li key={k.terim} className={`cip${k.kaynak === 'kullanici' ? ' kullanici' : ''}`}>
            {k.terim}
            {k.agirlik === 2 && <span className="agirlik"> ×2</span>}
            <button
              type="button"
              aria-label={`${k.terim} kelimesini çıkar`}
              onClick={() => duzelt({ silinenKelimeler: [...d.silinenKelimeler, k.terim], eklenenKelimeler: d.eklenenKelimeler.filter(x => x !== k.terim) })}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="satir-form">
        <input type="text" aria-label="Yeni kelime" placeholder="kelime ekle" value={yeni} onChange={e => setYeni(e.target.value)} onKeyDown={e => e.key === 'Enter' && (ekle(yeni), setYeni(''))} />
        <button type="button" className="dugme" onClick={() => (ekle(yeni), setYeni(''))}>
          Ekle
        </button>
      </div>
      {s.ilan.sozlukDisi.length > 0 && (
        <>
          <p className="soluk">Sözlükte olmayan ama ilanda öne çıkan kelimeler; anahtar kelimeyse ekle:</p>
          <ul className="cipler">
            {s.ilan.sozlukDisi
              .filter(x => !s.ilan!.kelimeler.some(k => k.terim === x))
              .map(x => (
                <li key={x} className="cip oneri-cip">
                  <button type="button" onClick={() => ekle(x)}>
                    + {x}
                  </button>
                </li>
              ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function IlanAnalizi() {
  const s = useSonuclar();
  const duzeltmeler = useDepo(d => d.ilanDuzeltmeleri);
  if (!s.ilan) return <BosDurum mesaj="İlan analizi için önce ilan metnini yapıştır." />;
  const { ust, istatistikler, sartlar } = s.ilan;
  const duzeltmeVar = JSON.stringify(duzeltmeler) !== JSON.stringify(BOS_DUZELTME);

  return (
    <section className="ekran">
      <h2>İlan analizi</h2>
      <p className="giris">
        Araç ilandaki şartları çıkarır ve olmazsa olmaz ya da artı diye ayırır. Gerçekte hangi şartın olmazsa olmaz olduğuna İK karar verir; yanlış
        bulduğunu düzeltebilirsin.
      </p>

      <div className="panel">
        <h3>İlanın üst bilgisi <EtiketRozeti etiket="gercek" /></h3>
        <dl className="kayit">
          <dt>Unvan</dt>
          <dd>{ust.unvan ?? '—'}</dd>
          <dt>Şirket</dt>
          <dd>{ust.sirket ?? '—'}</dd>
          <dt>Konum</dt>
          <dd>
            {ust.konum ?? '—'}
            {ust.model && `, ${MODEL_ADLARI[ust.model]}`}
          </dd>
          <dt>İlan yaşı</dt>
          <dd>{ust.yasGun === null ? 'yazmıyor' : ust.yasGun === 0 ? 'bugün' : `${ust.yasGun} gün`}</dd>
          <dt>Başvuran</dt>
          <dd>{basvuruYaz(ust.basvuru)}</dd>
          <dt>Kolay Başvuru</dt>
          <dd>{ust.kolayBasvuru ? 'evet' : 'görünmüyor'}</dd>
          <dt>Rol ailesi</dt>
          <dd>
            {ROL_AILESI_ADLARI[s.ilan.rolAilesi]}
            <span className="kaynak">{s.ilan.rolNedeni}</span>
          </dd>
        </dl>
        {istatistikler.length > 0 && (
          <>
            <h4>Başvuran istatistikleri</h4>
            <ul>
              {istatistikler.map((x, i) => (
                <li key={i}>{x.ham}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="panel">
        <h3>Şartlar</h3>
        {sartlar.length === 0 && <p>İlanda şart bulunamadı. Aşağıdan ekleyebilirsin.</p>}
        <ul className="sartlar">
          {sartlar.map(x => (
            <li key={x.id} className={`sart sart-${x.guc}`}>
              <div className="sart-ust">
                <strong>{TUR_ADLARI[x.tur]}</strong>: {sartDegeri(x)}
                {x.kullaniciDuzeltti && <span className="senin"> senin düzeltmen</span>}
              </div>
              <div className="sart-eylemler">
                <div className="anahtar" role="group" aria-label="Şartın gücü">
                  <button type="button" aria-pressed={x.guc === 'olmazsa-olmaz'} onClick={() => sartiDegistir(x, { guc: 'olmazsa-olmaz' })}>
                    olmazsa olmaz
                  </button>
                  <button type="button" aria-pressed={x.guc === 'arti'} onClick={() => sartiDegistir(x, { guc: 'arti' })}>
                    artı
                  </button>
                </div>
                <DegerDuzenleyici s={x} />
                <button type="button" className="dugme sessiz" onClick={() => sartiSil(x)}>
                  Sil
                </button>
              </div>
              <span className="kaynak">İlandaki cümle: "{x.kaynakCumle}"</span>
              <span className="kaynak">Kural: {x.kural}</span>
            </li>
          ))}
        </ul>
        <SartEkle />
        {duzeltmeVar && (
          <button type="button" className="dugme sessiz" onClick={() => duzelt(BOS_DUZELTME)}>
            Bütün düzeltmelerimi geri al
          </button>
        )}
      </div>

      <Kelimeler />

      <PerdeArkasi>
        <p>
          İlanlar genellikle "Aranan nitelikler", "Requirements" gibi bölümlere ayrılır. "En az", "must", "required" gibi kelimeler olmazsa olmaz;
          "tercihen", "a plus", "preferred" gibi kelimeler artı demektir. İşaret yoksa bu araç deneyim, eğitim, dil, askerlik, ehliyet ve konum
          şartlarını olmazsa olmaz, araç ve becerileri artı sayar. Bu bir varsayımdır.
        </p>
      </PerdeArkasi>
    </section>
  );
}
