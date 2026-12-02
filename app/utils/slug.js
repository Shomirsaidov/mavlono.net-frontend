// Tajik Cyrillic -> Latin, so poem URLs read like /poems/dili-man-bo-khayol-123.
const MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'gh', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', ӣ: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ӯ: 'u', ф: 'f', х: 'kh', ҳ: 'h', ч: 'ch', ҷ: 'j',
  ш: 'sh', э: 'e', ю: 'yu', я: 'ya',
  // Russian-only letters that occasionally appear in Tajik texts
  ы: 'i', щ: 'sh', ц: 'ts',
}

const MAX_SLUG = 60

// Latin, lowercase, hyphen-separated slug; '' when the text has nothing usable.
export function slugify(text, max = MAX_SLUG) {
  let out = ''
  for (const ch of String(text || '').normalize('NFC').toLowerCase()) {
    if (ch === 'ъ' || ch === 'ь' || ch === "'" || ch === '’' || ch === 'ʼ') continue // dropped: "са'ат" -> "saat"
    out += MAP[ch] ?? ch
  }
  out = out
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip accents on latin letters
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (out.length <= max) return out
  const cut = out.slice(0, max)
  const lastDash = cut.lastIndexOf('-')
  return (lastDash > max * 0.5 ? cut.slice(0, lastDash) : cut).replace(/-+$/, '')
}

// First non-empty line of a poem (legacy <br> tags count as line breaks).
const firstLineOf = (content) =>
  String(content || '').replace(/<br\s*\/?>/gi, '\n').split('\n').map((l) => l.trim()).find(Boolean) || ''

// Canonical URL path of a poem: /poems/<slug-of-first-line>-<id>. Falls back to /poems/<id>.
export function poemPath(poem) {
  if (!poem || poem.id == null) return '/poems'
  const slug = slugify(firstLineOf(poem.content))
  return slug ? `/poems/${slug}-${poem.id}` : `/poems/${poem.id}`
}

// Extracts the poem id from a route param: "123" (old URLs) or "some-slug-123" (new URLs).
// Returns null when the param does not end in an id.
export function poemIdFromParam(param) {
  const m = String(param || '').match(/(?:^|-)(\d+)$/)
  return m ? m[1] : null
}
