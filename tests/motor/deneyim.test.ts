import { alanDeneyimi, bosluklar, isAySayisi, toplamDeneyimAy, yoneticilikDeneyimi } from '../../src/motor/cv/deneyim';
import type { AyYil, Is, TarihAraligi } from '../../src/motor/tipler';
import { BUGUN } from '../yardimci';

/** '2020-01' / 'halen' / null'dan iş kurar. */
function is(bas: string | null, bit: string | null, unvan = 'Agent', maddeler: string[] = []): Is {
  const ayYil = (s: string): AyYil => ({ yil: Number(s.slice(0, 4)), ay: Number(s.slice(5, 7)) });
  const tarih: TarihAraligi | null = bas ? { bas: ayYil(bas), bit: bit === 'halen' ? 'halen' : ayYil(bit!), ham: `${bas} - ${bit}` } : null;
  return { unvan, sirket: null, tarih, maddeler, satirlar: [] };
}

test('cakisan isler iki kez sayilmaz', () => {
  expect(toplamDeneyimAy([is('2020-01', '2020-12'), is('2020-07', '2021-06')], BUGUN)).toBe(18);
});

test('bosluklar ve son isten bugune', () => {
  expect(bosluklar([is('2019-09', '2022-01'), is('2022-03', '2026-02')], BUGUN))
    .toEqual([expect.objectContaining({ ay: 9, uyari: true, bit: 'bugun' })]);
});

test('sorunlu tarihler', () => {
  const isler = [is(null, null), is('2027-01', '2027-06'), is('2024-05', '2023-01'), is('2020-01', 'halen')];
  expect(toplamDeneyimAy(isler, BUGUN)).toBe(83);
  expect(isAySayisi(isler[1].tarih, BUGUN)).toBeNull();
  expect(isAySayisi(isler[2].tarih, BUGUN)).toBeNull();
});

test('alan deneyimi', () => {
  const r = alanDeneyimi(
    [is('2022-03', '2026-02', 'Customer Support Specialist'), is('2019-09', '2022-01', 'Call Center Agent'), is('2018-01', '2019-06', 'Barista')],
    ['customer service', 'call center'],
    BUGUN,
  );
  expect(r).toEqual({ ay: 77, sayilanIsler: [0, 1] });
});

test('yoneticilik: unvan ve ekip kalibi, egitmek sayilmaz', () => {
  const r = yoneticilikDeneyimi([is('2021-01', '2022-12', 'Team Leader'), is('2019-01', '2020-12', 'Agent', ['Managed a team of 8 agents'])], BUGUN);
  expect(r).toMatchObject({ ay: 48, ekipBuyuklugu: 8 });
  expect(yoneticilikDeneyimi([is('2019-01', '2020-12', 'Agent', ['Trained 5 new agents'])], BUGUN).ay).toBe(0);
});
