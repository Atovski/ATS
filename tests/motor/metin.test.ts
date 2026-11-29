import { katla, kelimelere } from '../../src/motor/metin/katla';
import { kokBul } from '../../src/motor/metin/kok';
import { eslestir } from '../../src/motor/metin/eslestir';
import { hash } from '../../src/motor/metin/hash';
import { esAnlamGrubu } from '../../src/veri/esAnlamlilar';

test('katla', () => {
  expect(katla('MÜŞTERİ Hizmetleri İSTANBUL ılık Çağrı âdet')).toBe('musteri hizmetleri istanbul ilik cagri adet');
  expect(katla('İ')).toHaveLength(1);
  expect(katla('oﬃce')).toBe('oﬃce'); // bitişik harfi sadece akıllı okuyucu açar
});

test('kelimelere: konum, kesme isareti, nokta', () => {
  const k = kelimelere("Excel'de uzman, node.js ve C++; Excellence.");
  expect(k.map(x => x.katli)).toEqual(['excel', 'uzman', 'node.js', 've', 'c++', 'excellence']);
  expect(k[0]).toMatchObject({ ham: 'Excel', bas: 0, son: 5 });
});

test('kokBul', () => {
  expect(kokBul('hizmetlerinde')).toBe('hizmet');
  expect(kokBul('hizmetleri')).toBe('hizmet');
  expect(kokBul('musterilerin')).toBe(kokBul('musteri'));
  expect(kokBul('excel')).toBe('excel');
  expect(kokBul('excellence')).not.toBe('excel');
  expect(kokBul('customers')).toBe(kokBul('customer'));
  expect(kokBul('process')).toBe('process');
});

test('eslestir dort grup ve alt turler', () => {
  expect(eslestir('Advanced Excel skills', 'excel').tur).toBe('birebir');
  expect(eslestir('Excellence in service', 'Excel').tur).toBe('yanlis');
  expect(eslestir('5 yıl müşteri hizmetlerinde çalıştım', 'müşteri hizmetleri').tur).toBe('ek');
  expect(eslestir('customer support specialist', 'customer service').tur).toBe('es-anlamli');
  expect(eslestir('çağrı merkezi deneyimi', 'call center').tur).toBe('ceviri');
  expect(eslestir('Satış', 'Zendesk').tur).toBe('yok');
  expect(eslestir('Advanced Excel skills', 'excel').konumlar).toEqual([{ bas: 9, son: 14 }]);
});

test('tasarimdaki es anlam gruplari var', () => {
  for (const t of ['customer support', 'contact center', 'ekip lideri', 'customer relationship management'])
    expect(esAnlamGrubu(t)).toBeDefined();
});

test('hash kararli', () => {
  expect(hash('a')).toBe(hash('a'));
  expect(hash('a')).not.toBe(hash('b'));
  expect(hash('a')).toHaveLength(8);
});
