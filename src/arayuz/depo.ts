// Uygulama durumu: girdiler burada, sonuçlar girdilerden türetilir (useSonuclar).
// Kalıcı alanlar tarayıcının IndexedDB'sinde durur; CV'nin okunmuş hâli saklanmaz, açılışta yeniden okunur.
import { createStore } from 'zustand/vanilla';
import { persist, type PersistStorage } from 'zustand/middleware';
import type { AdayBilgileri, IlanDuzeltmeleri, Okuyucu } from '../motor/tipler';
import type { CvOkuma } from '../motor/cvOku';
import { CvOkumaHatasi } from '../motor/pdf/cikar';
import { BOS_DUZELTME } from '../motor/ilan/analiz';
import { CV_HATA_METINLERI } from '../veri/metinler';
import { ORNEK_ILANLAR } from '../veri/ornekIlanlar';

export type EkranAdi = 'girdiler' | 'rapor' | 'makinenin-gozu' | 'aday-kaydi' | 'ilan' | 'bilgiler' | 'kapi1' | 'kapi3' | 'ats101';
export type OrnekCvDuzeni = 'tek-sutun' | 'iki-sutun' | 'canva-benzeri';

export interface DepoDurumu {
  cvDosyasi: { ad: string; veri: Uint8Array } | null;
  cvOkuma: CvOkuma | null;
  cvHata: string | null;
  cvOkunuyor: boolean;
  ilanMetni: string;
  kullaniciBilgileri: Partial<AdayBilgileri>;
  ilanDuzeltmeleri: IlanDuzeltmeleri;
  seciliOkuyucu: Okuyucu;
  ekran: EkranAdi;
  cvYukle(ad: string, veri: Uint8Array): Promise<void>;
  ornekYukle(duzen: OrnekCvDuzeni, ilanId: string): Promise<void>;
  ilanAyarla(metin: string): void;
  bilgiGuncelle(p: Partial<AdayBilgileri>): void;
  duzeltmeGuncelle(p: Partial<IlanDuzeltmeleri>): void;
  okuyucuSec(o: Okuyucu): void;
  ekranSec(e: EkranAdi): void;
  hepsiniSil(): Promise<void>;
}

export type KaliciDurum = Pick<DepoDurumu, 'cvDosyasi' | 'ilanMetni' | 'kullaniciBilgileri' | 'ilanDuzeltmeleri' | 'seciliOkuyucu'>;

export const DEPO_ADI = 'ats-rontgeni';

const BASLANGIC = {
  cvDosyasi: null,
  cvOkuma: null,
  cvHata: null,
  cvOkunuyor: false,
  ilanMetni: '',
  kullaniciBilgileri: {},
  ilanDuzeltmeleri: BOS_DUZELTME,
  seciliOkuyucu: 'akilli' as Okuyucu,
  ekran: 'girdiler' as EkranAdi,
};

function hataMetni(hata: unknown): string {
  if (hata instanceof CvOkumaHatasi) return CV_HATA_METINLERI[hata.kod];
  return `CV okunurken beklenmeyen bir hata oldu: ${(hata as Error)?.message ?? String(hata)}`;
}

export function depoOlustur(
  depolama: PersistStorage<KaliciDurum>,
  cvOkuyucu: (d: { ad: string; veri: Uint8Array }) => Promise<CvOkuma>,
  ornekGetir: (duzen: OrnekCvDuzeni) => Promise<Uint8Array> = async () => {
    throw new Error('örnek CV getirilemedi');
  },
) {
  return createStore<DepoDurumu>()(
    persist(
      (set, get, api) => ({
        ...BASLANGIC,
        async cvYukle(ad, veri) {
          set({ cvDosyasi: { ad, veri }, cvOkunuyor: true, cvHata: null });
          try {
            const cvOkuma = await cvOkuyucu({ ad, veri });
            if (get().cvDosyasi?.veri === veri) set({ cvOkuma, cvOkunuyor: false });
          } catch (hata) {
            set({ cvOkuma: null, cvOkunuyor: false, cvHata: hataMetni(hata) });
          }
        },
        async ornekYukle(duzen, ilanId) {
          const ilan = ORNEK_ILANLAR.find(i => i.id === ilanId);
          if (ilan) get().ilanAyarla(ilan.metin);
          set({ cvOkunuyor: true, cvHata: null });
          try {
            await get().cvYukle(`ornek-${duzen}.pdf`, await ornekGetir(duzen));
          } catch (hata) {
            set({ cvOkunuyor: false, cvHata: hataMetni(hata) });
          }
        },
        ilanAyarla(metin) {
          if (metin !== get().ilanMetni) set({ ilanMetni: metin, ilanDuzeltmeleri: BOS_DUZELTME });
        },
        bilgiGuncelle(p) {
          set({ kullaniciBilgileri: { ...get().kullaniciBilgileri, ...p } });
        },
        duzeltmeGuncelle(p) {
          set({ ilanDuzeltmeleri: { ...get().ilanDuzeltmeleri, ...p } });
        },
        okuyucuSec(seciliOkuyucu) {
          set({ seciliOkuyucu });
        },
        ekranSec(ekran) {
          set({ ekran });
        },
        async hepsiniSil() {
          set({ ...BASLANGIC });
          await new Promise(r => setTimeout(r, 0));
          await api.persist.clearStorage();
        },
      }),
      {
        name: DEPO_ADI,
        storage: depolama,
        partialize: d => ({
          cvDosyasi: d.cvDosyasi,
          ilanMetni: d.ilanMetni,
          kullaniciBilgileri: d.kullaniciBilgileri,
          ilanDuzeltmeleri: d.ilanDuzeltmeleri,
          seciliOkuyucu: d.seciliOkuyucu,
        }),
        onRehydrateStorage: () => durum => {
          if (durum?.cvDosyasi) void durum.cvYukle(durum.cvDosyasi.ad, durum.cvDosyasi.veri);
        },
      },
    ),
  );
}
