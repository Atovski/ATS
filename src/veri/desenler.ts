// İletişim bilgisi desenleri. Bilerek saf: yapışık metinde yanlış değer bulmaları (ör. e-postanın
// sonuna yapışan "LinkedIn") eski tip okuyucuların hatasını gösterir.

export const EPOSTA = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;

export const TELEFON = /(?:\+\d{1,3}[\s.-]?)?\(?\d{3,4}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/;

export const LINKEDIN_URL = /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_%-]+\/?/i;

/** Bir satırın sonunda değeri olmayan iletişim etiketi ("LinkedIn:", "Telefon:"). */
export const ILETISIM_ETIKETI = /(?:^|\s)(LinkedIn|E-?mail|E-?posta|Phone|Telefon|Tel|Mobile|Cep|Address|Adres|Website)\s*:\s*$/i;
