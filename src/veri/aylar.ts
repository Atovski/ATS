// Ay adları ve kısaltmaları (katlanmış hâlleriyle) ve "hâlâ devam ediyor" ifadeleri. Tasarım §6.2.

export const AYLAR: Record<string, number> = {
  // Türkçe
  ocak: 1, subat: 2, mart: 3, nisan: 4, mayis: 5, haziran: 6, temmuz: 7, agustos: 8, eylul: 9, ekim: 10, kasim: 11, aralik: 12,
  oca: 1, sub: 2, mar: 3, nis: 4, may: 5, haz: 6, tem: 7, agu: 8, eyl: 9, eki: 10, kas: 11, ara: 12,
  // İngilizce
  january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

/** Uzun adlar önce gelsin diye sıralı (düzenli ifadede "mart" "mar"dan önce denenir). */
export const AY_ADLARI = Object.keys(AYLAR).sort((a, b) => b.length - a.length);

export const DEVAM_IFADELERI = ['devam ediyor', 'devam', 'gunumuze', 'gunumuz', 'su an', 'suan', 'halen', 'hala', 'present', 'current', 'ongoing', 'to date', 'today', 'now'];
