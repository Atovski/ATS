// Tarayıcıdaki tek depo örneği ve React kancaları.
import { useMemo } from 'react';
import { useStore } from 'zustand';
import type { PersistStorage } from 'zustand/middleware';
import { del, get, set } from 'idb-keyval';
import { depoOlustur, type DepoDurumu, type KaliciDurum, type OrnekCvDuzeni } from './depo';
import { tarayicidaCvOku } from './pdfjsTarayici';
import { akisiCalistir, type Sonuclar } from '../motor/akis';

/** IndexedDB; JSON'a çevirmeden yazar, böylece CV dosyası (Uint8Array) olduğu gibi saklanır. */
const idbDepolama: PersistStorage<KaliciDurum> = {
  getItem: async ad => (await get(ad)) ?? null,
  setItem: async (ad, deger) => {
    await set(ad, deger);
  },
  removeItem: async ad => {
    await del(ad);
  },
};

async function ornekGetir(duzen: OrnekCvDuzeni): Promise<Uint8Array> {
  const yanit = await fetch(`${import.meta.env.BASE_URL}ornekler/${duzen}.pdf`);
  if (!yanit.ok) throw new Error(`örnek CV indirilemedi (${yanit.status})`);
  return new Uint8Array(await yanit.arrayBuffer());
}

export const depo = depoOlustur(idbDepolama, tarayicidaCvOku, ornekGetir);

export function useDepo<T>(secici: (d: DepoDurumu) => T): T {
  return useStore(depo, secici);
}

/** "Bugün" açılışta bir kez alınır; aynı oturumda sonuçlar değişmez. */
const BUGUN = new Date();

export function useSonuclar(): Sonuclar {
  const cv = useDepo(d => d.cvOkuma);
  const ilanMetni = useDepo(d => d.ilanMetni);
  const kullaniciBilgileri = useDepo(d => d.kullaniciBilgileri);
  const ilanDuzeltmeleri = useDepo(d => d.ilanDuzeltmeleri);
  const seciliOkuyucu = useDepo(d => d.seciliOkuyucu);
  return useMemo(
    () => akisiCalistir({ cv, ilanMetni, kullaniciBilgileri, ilanDuzeltmeleri, seciliOkuyucu }, BUGUN),
    [cv, ilanMetni, kullaniciBilgileri, ilanDuzeltmeleri, seciliOkuyucu],
  );
}
