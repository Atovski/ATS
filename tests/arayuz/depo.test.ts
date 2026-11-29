import type { PersistStorage, StorageValue } from 'zustand/middleware';
import { depoOlustur, type KaliciDurum } from '../../src/arayuz/depo';
import { CvOkumaHatasi } from '../../src/motor/pdf/cikar';

function bellekDepolama(): PersistStorage<KaliciDurum> {
  const harita = new Map<string, StorageValue<KaliciDurum>>();
  return {
    getItem: async ad => harita.get(ad) ?? null,
    setItem: async (ad, deger) => void harita.set(ad, deger),
    removeItem: async ad => void harita.delete(ad),
  };
}

test('kalici alanlar ve hepsini sil', async () => {
  const d = bellekDepolama();
  const depo = depoOlustur(d, async () => {
    throw new Error('kullanılmaz');
  });
  depo.getState().ilanAyarla('ilan');
  depo.getState().bilgiGuncelle({ vardiya: true });
  await new Promise(r => setTimeout(r, 0));
  expect((await d.getItem('ats-rontgeni'))!.state).toMatchObject({ ilanMetni: 'ilan', kullaniciBilgileri: { vardiya: true } });
  expect((await d.getItem('ats-rontgeni'))!.state).not.toHaveProperty('cvOkuma');
  await depo.getState().hepsiniSil();
  expect(depo.getState()).toMatchObject({ ilanMetni: '', kullaniciBilgileri: {}, cvDosyasi: null, cvOkuma: null });
  expect(await d.getItem('ats-rontgeni')).toBeNull();
});

test('cv okuma hatasi Turkce mesaja doner', async () => {
  const depo = depoOlustur(bellekDepolama(), async () => {
    throw new CvOkumaHatasi('parolali');
  });
  await depo.getState().cvYukle('cv.pdf', new Uint8Array([1]));
  expect(depo.getState().cvHata).toBe("Bu PDF parolayla korunuyor. ATS'ler de parolalı dosyayı okuyamaz; parolasız bir kopya yükle.");
});
