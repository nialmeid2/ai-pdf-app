const tesseractLangMap = {
  // Common languages
  'af': 'afr',       // Afrikaans
  'am': 'amh',       // Amharic
  'ar': 'ara',       // Arabic
  'as': 'asm',       // Assamese
  'az': 'aze',       // Azerbaijani (Latin)
  'az-Cyrl': 'aze_cyrl', // Azerbaijani (Cyrillic)
  'be': 'bel',       // Belarusian
  'bn': 'ben',       // Bengali
  'bo': 'bod',       // Tibetan
  'bs': 'bos',       // Bosnian
  'bg': 'bul',       // Bulgarian
  'ca': 'cat',       // Catalan
  'ceb': 'ceb',      // Cebuano
  'cs': 'ces',       // Czech
  'zh-CN': 'chi_sim', // Chinese (Simplified)
  'zh-TW': 'chi_tra', // Chinese (Traditional)
  'chr': 'chr',      // Cherokee
  'cy': 'cym',       // Welsh
  'da': 'dan',       // Danish
  'de': 'deu',       // German
  'dz': 'dzo',       // Dzongkha
  'el': 'ell',       // Modern Greek
  'en': 'eng',       // English
  'enm': 'enm',      // Middle English
  'eo': 'epo',       // Esperanto
  'et': 'est',       // Estonian
  'eu': 'eus',       // Basque
  'fa': 'fas',       // Persian
  'fi': 'fin',       // Finnish
  'fr': 'fra',       // French
  'frk': 'frk',      // German Fraktur
  'frm': 'frm',      // Middle French
  'ga': 'gle',       // Irish
  'gl': 'glg',       // Galician
  'grc': 'grc',      // Ancient Greek
  'gu': 'guj',       // Gujarati
  'ht': 'hat',       // Haitian Creole
  'he': 'heb',       // Hebrew
  'hi': 'hin',       // Hindi
  'hr': 'hrv',       // Croatian
  'hu': 'hun',       // Hungarian
  'iu': 'iku',       // Inuktitut
  'id': 'ind',       // Indonesian
  'is': 'isl',       // Icelandic
  'it': 'ita',       // Italian
  'it-old': 'ita_old', // Old Italian
  'ja': 'jpn',       // Japanese
  'kn': 'kan',       // Kannada
  'ka': 'kat',       // Georgian
  'ka-old': 'kat_old', // Old Georgian
  'kk': 'kaz',       // Kazakh
  'km': 'khm',       // Khmer
  'ky': 'kir',       // Kyrgyz
  'ko': 'kor',       // Korean
  'ku': 'kur',       // Kurdish
  'lo': 'lao',       // Lao
  'la': 'lat',       // Latin
  'lv': 'lav',       // Latvian
  'lt': 'lit',       // Lithuanian
  'ml': 'mal',       // Malayalam
  'mr': 'mar',       // Marathi
  'mk': 'mkd',       // Macedonian
  'mt': 'mit',       // Maltese
  'ms': 'msa',       // Malay
  'my': 'mya',       // Burmese
  'ne': 'nep',       // Nepali
  'nl': 'nld',       // Dutch
  'no': 'nor',       // Norwegian
  'or': 'ori',       // Oriya
  'pa': 'pan',       // Punjabi
  'pl': 'pol',       // Polish
  'pt': 'por',       // Portuguese
  'ps': 'pus',       // Pashto
  'ro': 'ron',       // Romanian
  'ru': 'rus',       // Russian
  'sa': 'san',       // Sanskrit
  'si': 'sin',       // Sinhala
  'sk': 'slk',       // Slovak
  'sl': 'slv',       // Slovenian
  'es': 'spa',       // Spanish
  'es-old': 'spa_old', // Old Spanish
  'sq': 'sqi',       // Albanian
  'sr': 'srp',       // Serbian (Cyrillic)
  'sr-Latn': 'srp_latn', // Serbian (Latin)
  'sw': 'swa',       // Swahili
  'sv': 'swe',       // Swedish
  'syr': 'syr',      // Syriac
  'ta': 'tam',       // Tamil
  'te': 'tel',       // Telugu
  'tg': 'tgk',       // Tajik
  'tl': 'tgl',       // Tagalog
  'th': 'tha',       // Thai
  'ti': 'tir',       // Tigrinya
  'tr': 'tur',       // Turkish
  'ug': 'uig',       // Uyghur
  'uk': 'ukr',       // Ukrainian
  'ur': 'urd',       // Urdu
  'uz': 'uzb',       // Uzbek (Latin)
  'uz-Cyrl': 'uzb_cyrl', // Uzbek (Cyrillic)
  'vi': 'vie',       // Vietnamese
  'yi': 'yid',       // Yiddish
};

const tesseractToNavigatorLang = {
  // Common languages
  afr: 'af',       // Afrikaans
  amh: 'am',       // Amharic
  ara: 'ar',       // Arabic
  asm: 'as',       // Assamese
  aze: 'az',       // Azerbaijani (Latin)
  aze_cyrl: 'az-Cyrl', // Azerbaijani (Cyrillic)
  bel: 'be',       // Belarusian
  ben: 'bn',       // Bengali
  bod: 'bo',       // Tibetan
  bos: 'bs',       // Bosnian
  bul: 'bg',       // Bulgarian
  cat: 'ca',       // Catalan
  ceb: 'ceb',      // Cebuano
  ces: 'cs',       // Czech
  chi_sim: 'zh-CN', // Chinese (Simplified)
  chi_tra: 'zh-TW', // Chinese (Traditional)
  chr: 'chr',      // Cherokee
  cym: 'cy',       // Welsh
  dan: 'da',       // Danish
  deu: 'de',       // German
  dzo: 'dz',       // Dzongkha
  ell: 'el',       // Modern Greek
  eng: 'en',       // English
  enm: 'enm',      // Middle English
  epo: 'eo',       // Esperanto
  est: 'et',       // Estonian
  eus: 'eu',       // Basque
  fas: 'fa',       // Persian
  fin: 'fi',       // Finnish
  fra: 'fr',       // French
  frk: 'frk',      // German Fraktur
  frm: 'frm',      // Middle French
  gle: 'ga',       // Irish
  glg: 'gl',       // Galician
  grc: 'grc',      // Ancient Greek
  guj: 'gu',       // Gujarati
  hat: 'ht',       // Haitian Creole
  heb: 'he',       // Hebrew
  hin: 'hi',       // Hindi
  hrv: 'hr',       // Croatian
  hun: 'hu',       // Hungarian
  iku: 'iu',       // Inuktitut
  ind: 'id',       // Indonesian
  isl: 'is',       // Icelandic
  ita: 'it',       // Italian
  ita_old: 'it-old', // Old Italian
  jpn: 'ja',       // Japanese
  kan: 'kn',       // Kannada
  kat: 'ka',       // Georgian
  kat_old: 'ka-old', // Old Georgian
  kaz: 'kk',       // Kazakh
  khm: 'km',       // Khmer
  kir: 'ky',       // Kyrgyz
  kor: 'ko',       // Korean
  kur: 'ku',       // Kurdish
  lao: 'lo',       // Lao
  lat: 'la',       // Latin
  lav: 'lv',       // Latvian
  lit: 'lt',       // Lithuanian
  mal: 'ml',       // Malayalam
  mar: 'mr',       // Marathi
  mkd: 'mk',       // Macedonian
  mit: 'mt',       // Maltese
  msa: 'ms',       // Malay
  mya: 'my',       // Burmese
  nep: 'ne',       // Nepali
  nld: 'nl',       // Dutch
  nor: 'no',       // Norwegian
  ori: 'or',       // Oriya
  pan: 'pa',       // Punjabi
  pol: 'pl',       // Polish
  por: 'pt',       // Portuguese
  pus: 'ps',       // Pashto
  ron: 'ro',       // Romanian
  rus: 'ru',       // Russian
  san: 'sa',       // Sanskrit
  sin: 'si',       // Sinhala
  slk: 'sk',       // Slovak
  slv: 'sl',       // Slovenian
  spa: 'es',       // Spanish
  spa_old: 'es-old', // Old Spanish
  sqi: 'sq',       // Albanian
  srp: 'sr',       // Serbian (Cyrillic)
  srp_latn: 'sr-Latn', // Serbian (Latin)
  swa: 'sw',       // Swahili
  swe: 'sv',       // Swedish
  syr: 'syr',      // Syriac
  tam: 'ta',       // Tamil
  tel: 'te',       // Telugu
  tgk: 'tg',       // Tajik
  tgl: 'tl',       // Tagalog
  tha: 'th',       // Thai
  tir: 'ti',       // Tigrinya
  tur: 'tr',       // Turkish
  uig: 'ug',       // Uyghur
  ukr: 'uk',       // Ukrainian
  urd: 'ur',       // Urdu
  uzb: 'uz',       // Uzbek (Latin)
  uzb_cyrl: 'uz-Cyrl', // Uzbek (Cyrillic)
  vie: 'vi',       // Vietnamese
  yid: 'yi',       // Yiddish
};

export function getTesseractLang(lang: string) {
    return tesseractLangMap[lang.split('-')[0]] || 'eng'
}

export function getNavigatorLanguage(tesseractLang: string) {
    return tesseractToNavigatorLang[tesseractLang] || 'en'
}