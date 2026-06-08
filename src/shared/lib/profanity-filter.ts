/**
 * Filter запрещённой лексики: нецензурная брань и упоминания наркотиков
 * (RU/EN, транслит, leet, «не та раскладка»). Для никнеймов и отображаемых имён.
 */

const EN_TO_RU_KEYS: Record<string, string> = {
  '`': 'ё',
  q: 'й',
  w: 'ц',
  e: 'у',
  r: 'к',
  t: 'е',
  y: 'н',
  u: 'г',
  i: 'ш',
  o: 'щ',
  p: 'з',
  '[': 'х',
  ']': 'ъ',
  a: 'ф',
  s: 'ы',
  d: 'в',
  f: 'а',
  g: 'п',
  h: 'р',
  j: 'о',
  k: 'л',
  l: 'д',
  ';': 'ж',
  "'": 'э',
  z: 'я',
  x: 'ч',
  c: 'с',
  v: 'м',
  b: 'и',
  n: 'т',
  m: 'ь',
  ',': 'б',
  '.': 'ю',
}

const RU_TO_EN_KEYS: Record<string, string> = Object.fromEntries(
  Object.entries(EN_TO_RU_KEYS).map(([en, ru]) => [ru, en]),
)

/** Латиница, похожая на кириллицу → латиница. */
const HOMOGLYPH_TO_LATIN: Record<string, string> = {
  а: 'a',
  А: 'a',
  в: 'b',
  В: 'b',
  е: 'e',
  Е: 'e',
  ё: 'e',
  Ё: 'e',
  к: 'k',
  К: 'k',
  м: 'm',
  М: 'm',
  н: 'h',
  Н: 'h',
  о: 'o',
  О: 'o',
  р: 'p',
  Р: 'p',
  с: 'c',
  С: 'c',
  т: 't',
  Т: 't',
  у: 'y',
  У: 'y',
  х: 'x',
  Х: 'x',
  і: 'i',
  І: 'i',
}

const LEET_MAP: Record<string, string> = {
  '@': 'a',
  '4': 'a',
  '8': 'b',
  '(': 'c',
  '<': 'c',
  '3': 'e',
  '6': 'g',
  '9': 'g',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '0': 'o',
  '5': 's',
  $: 's',
  '7': 't',
  '+': 't',
  '2': 'z',
  '€': 'e',
  '£': 'e',
}

/**
 * Нецензурная брань. Короткие (3 символа) — только полное совпадение compact-строки.
 */
const BLOCKED_PROFANITY_TERMS: string[] = [
  // RU
  'хуй',
  'хуя',
  'хуе',
  'хую',
  'хуи',
  'хуё',
  'пизд',
  'пезд',
  'пздц',
  'бляд',
  'блят',
  'бля',
  'блять',
  'ебан',
  'ебат',
  'ебёт',
  'ебет',
  'ебал',
  'ебля',
  'ёб',
  'йоб',
  'сука',
  'сучк',
  'мудил',
  'мудак',
  'мудо',
  'пидор',
  'пидр',
  'педик',
  'педера',
  'залуп',
  'манда',
  'долбо',
  'долба',
  'гандон',
  'гондон',
  'шлюх',
  'шлюш',
  'дроч',
  'дрочи',
  'уеб',
  'уёб',
  'выеб',
  'въеб',
  'нахуй',
  'похуй',
  'охуе',
  'охуи',
  'захуй',
  'хер',
  'херн',
  'жоп',
  'жопа',
  'срать',
  'срал',
  'сран',
  'говн',
  'дерьм',
  // Transliteration / obfuscation
  'hui',
  'xui',
  'xuy',
  'xyu',
  'huy',
  'huй',
  'pizd',
  'pisd',
  'pezda',
  'blyad',
  'blyat',
  'bljad',
  'blat',
  'suka',
  'cyka',
  'sooka',
  'ebal',
  'ebat',
  'eblan',
  'yeban',
  'yebat',
  'mudak',
  'pidor',
  'pidr',
  'pedik',
  'peder',
  'zalup',
  'shlyuh',
  'shluh',
  'droch',
  'nahui',
  'pohui',
  'ohuel',
  'zaeb',
  'zaep',
  'vyeb',
  'ueb',
  'jop',
  'zhop',
  'her',
  'govn',
  'dermo',
  // EN
  'fuck',
  'fuk',
  'fck',
  'fcuk',
  'phuck',
  'fucker',
  'fucking',
  'shit',
  'sh1t',
  'bullshit',
  'bitch',
  'b1tch',
  'cunt',
  'dick',
  'd1ck',
  'cock',
  'c0ck',
  'pussy',
  'pusy',
  'asshole',
  'bastard',
  'whore',
  'slut',
  'nigger',
  'nigga',
  'faggot',
  'fagot',
]

/**
 * Наркотики и сленг (RU/EN/транслит). Без слишком общих слов (соль, speed, grass, crack внутри других слов).
 */
const BLOCKED_DRUG_TERMS: string[] = [
  // RU — названия и сленг
  'героин',
  'герыч',
  'герич',
  'кокаин',
  'кокаином',
  'марихуан',
  'мариван',
  'мариуан',
  'конопл',
  'конопля',
  'гашиш',
  'гашеш',
  'амфетамин',
  'амфет',
  'метамфетамин',
  'метамф',
  'мефедрон',
  'мефедр',
  'мефед',
  'экстази',
  'экстазы',
  'спайс',
  'спайсы',
  'фентанил',
  'фентан',
  'морфин',
  'морфий',
  'опиум',
  'опий',
  'псилоцибин',
  'псилоб',
  'кетамин',
  'кетам',
  'наркот',
  'наркотик',
  'наркоман',
  'наркота',
  'наркош',
  'заклад',
  'закладк',
  'дурман',
  'шишки',
  'шишк',
  'бошки',
  'бошк',
  'травк',
  'травка',
  'анаш',
  'крокодил', // дезоморфин
  'крокод',
  'винт',
  'дмт',
  'лсд',
  'мдма',
  'кодеин',
  'прометазин',
  'оксикодон',
  'оксиконтин',
  'ксанакс',
  'каннабис',
  'каннаби',
  // Transliteration / EN
  'heroin',
  'heroins',
  'geroin',
  'cocaine',
  'kokain',
  'cocain',
  'marijuana',
  'marihuana',
  'marijuan',
  'cannabis',
  'cannabi',
  'hashish',
  'gashish',
  'amphetamine',
  'amfetamin',
  'methamphetamine',
  'methamphet',
  'metamfetamin',
  'mephedrone',
  'mefedron',
  'mephedron',
  'ecstasy',
  'ecstasi',
  'extazy',
  'fentanyl',
  'fentanil',
  'morphine',
  'morfin',
  'opium',
  'opiy',
  'psilocybin',
  'psiloby',
  'ketamine',
  'ketamin',
  'narcotic',
  'narkotic',
  'narcot',
  'narkot',
  'narco',
  'zaklad',
  'travka',
  'travk',
  'spajs',
  'spais',
  'mdma',
  'lsd',
  'dmt',
  'codeine',
  'promethazine',
  'oxycodone',
  'oxycontin',
  'xanax',
  'crackcoc', // крэк без ложного срабатывания на «cracker»
  'drugdealer',
  'druglord',
  'junkie',
  'weed',
  'weeds',
  'bong',
  'bongs',
  'overdose',
  'передоз',
  'овердоз',
]

const BLOCKED_TERMS: string[] = [...BLOCKED_PROFANITY_TERMS, ...BLOCKED_DRUG_TERMS]

export const PROFANITY_REJECTION_MESSAGE =
  'Inappropriate language: nickname cannot contain profanity or drug references'

export const PROFANITY_REJECTION_MESSAGE_NAME =
  'Inappropriate language: name cannot contain profanity'

function mapKeyboardLayout(text: string, table: Record<string, string>): string {
  let out = ''
  for (const ch of text) {
    const lower = ch.toLowerCase()
    out += table[lower] ?? table[ch] ?? ch
  }
  return out
}

function replaceHomoglyphs(text: string): string {
  let out = ''
  for (const ch of text) {
    out += HOMOGLYPH_TO_LATIN[ch] ?? ch
  }
  return out
}

function applyLeet(text: string): string {
  let out = ''
  for (const ch of text.toLowerCase()) {
    out += LEET_MAP[ch] ?? ch
  }
  return out
}

function collapseRepeats(text: string, maxRun = 2): string {
  if (!text) return ''
  let out = ''
  let prev = ''
  let run = 0
  for (const ch of text) {
    if (ch === prev) {
      run += 1
      if (run <= maxRun) out += ch
    } else {
      prev = ch
      run = 1
      out += ch
    }
  }
  return out
}

/** Оставляем буквы/цифры (латиница + кириллица) для поиска внутри строки. */
function compactAlphanumeric(text: string): string {
  return text
    .toLowerCase()
    .replace(/[_\s\-.]+/g, '')
    .replace(/[^a-z0-9\u0400-\u04ff]/g, '')
}

/**
 * Короткие однозначные корни — ищем внутри строки (testxui) и по частям (test_xui).
 * Без «ass» / «hell», чтобы не ловить classic / hello.
 */
const SHORT_INSIDE_WORD_TERMS = new Set([
  'xui',
  'hui',
  'huy',
  'xuy',
  'xyu',
  'хуй',
  'хуя',
  'хуе',
  'бля',
  'ёб',
  'еб',
  'lsd',
  'лсд',
  'dmt',
  'mdma',
  'мдма',
  'weed',
  'kok',
  'piz',
  'pez',
  'bly',
  'suk',
  'cyk',
  'ger',
  'her',
  'mef',
  'spj',
  'spais',
  'spajs',
])

/** Разбивает ник / имя: test_xui → [test_xui, test, xui] */
function splitCheckFragments(raw: string): string[] {
  const fragments = new Set<string>()
  const trimmed = raw.trim()
  if (trimmed) fragments.add(trimmed)
  for (const part of trimmed.split(/[_\s.\-]+/)) {
    const piece = part.trim()
    if (piece.length >= 2) fragments.add(piece)
  }
  return [...fragments]
}

function prepareVariants(raw: string): string[] {
  const base = raw.trim()
  if (!base) return []

  const variants = new Set<string>()
  const push = (value: string) => {
    const c = compactAlphanumeric(value)
    if (c.length >= 2) variants.add(c)
    const collapsed = collapseRepeats(c)
    if (collapsed.length >= 2) variants.add(collapsed)
  }

  push(base)
  push(replaceHomoglyphs(base))
  push(applyLeet(base))
  push(applyLeet(replaceHomoglyphs(base)))

  const enAsRu = mapKeyboardLayout(base, EN_TO_RU_KEYS)
  const ruAsEn = mapKeyboardLayout(base, RU_TO_EN_KEYS)
  push(enAsRu)
  push(ruAsEn)
  push(applyLeet(enAsRu))
  push(applyLeet(ruAsEn))
  push(replaceHomoglyphs(enAsRu))
  push(replaceHomoglyphs(ruAsEn))

  return [...variants]
}

function termMatches(compact: string, term: string): boolean {
  if (!term || !compact) return false
  if (compact === term) return true
  if (term.length <= 3) {
    if (SHORT_INSIDE_WORD_TERMS.has(term)) {
      return compact.includes(term)
    }
    return compact === term
  }
  return compact.includes(term)
}

function textContainsBlockedTerm(raw: string): boolean {
  for (const fragment of splitCheckFragments(raw)) {
    const variants = prepareVariants(fragment)
    for (const variant of variants) {
      for (const term of BLOCKED_TERMS) {
        const normalizedTerm = compactAlphanumeric(term)
        if (normalizedTerm && termMatches(variant, normalizedTerm)) {
          return true
        }
      }
    }
  }
  return false
}

/**
 * Проверяет строку на запрещённую лексику (брань, наркотики; транслит и «не та раскладка»).
 */
export function containsProfanity(raw: string): boolean {
  if (!raw?.trim()) return false
  return textContainsBlockedTerm(raw)
}

export function getProfanityRejectionReason(
  raw: string,
  field: 'username' | 'name' = 'username',
): string | null {
  if (!containsProfanity(raw)) return null
  return field === 'name' ? PROFANITY_REJECTION_MESSAGE_NAME : PROFANITY_REJECTION_MESSAGE
}

export function validateUsernameProfanity(username: string): {
  ok: true
} | {
  ok: false
  error: string
} {
  const reason = getProfanityRejectionReason(username, 'username')
  if (reason) return { ok: false, error: reason }
  return { ok: true }
}
