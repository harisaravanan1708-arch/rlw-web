/**
 * Downloads every photograph used by the site into public/images/rlw/ and verifies it.
 *   node scripts/fetch-real-photos.mjs
 *
 * - Cabin renders come straight from the supplied URLs.
 * - Car side / top views are the supplied renders too, cut out onto white by build-assets.mjs (Chrome).
 * - The other slots are Wikimedia Commons photographs, pinned by file title so a re-run gets the same
 *   pictures. Their authors and licences are written to src/lib/photo-credits.json and CREDITS.md.
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'public/images/rlw')
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; studio-asset-fetcher/1.0)' }
const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/'
const higgs = (file) => `https://images.higgs.ai/?default=1&output=jpg&url=${encodeURIComponent(`${CDN}${file}.png`)}&w=2400&q=90`

const RENDERS = {
  'pkg-01-seats-floor': 'hf_20261205_062625_5d775aee-fd95-44ed-9bb3-0bcf480e6b33',
  'pkg-04-sedan-makeover': 'hf_20261205_062627_143b26f2-346a-4e17-8b67-9cfb8f01bcd0',
  'pkg-05-pillars-beading': 'hf_20261205_062544_3b1ec3d5-5f77-4a44-b066-60c164b2b966',
}

const COMMONS = {
  'pkg-02-roof-lining': 'File:Rolls-Royce Phantom VIII Series II Scivaro Grey Peony Pink Iceland Moss (12).jpg',
  'pkg-03-door-damping': 'File:Genesis G90 RS4 SDS Obsidian Black Bordeaux Brown Two-tone (69).jpg',
  'pkg-06-dashboard-steering': 'File:Geneva Motor Show 2011 - BMW M3 Coupe Interior (5560367245).jpg',
  'before-stock': 'File:1999 Chrysler Sebring LXi (22399486494).jpg',
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: HEADERS })
    if (response.ok) return response
    if (attempt === 6 || (response.status !== 429 && response.status < 500)) throw new Error(`${response.status} for ${url}`)
    await sleep(attempt * 8000)
  }
}

/** Width of a JPEG from its start-of-frame marker; throws if the bytes are not a JPEG. */
function jpegWidth(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('not a JPEG')
  for (let i = 2; i < bytes.length - 9; ) {
    const marker = bytes[i + 1]
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return bytes.readUInt16BE(i + 7)
    i += 2 + bytes.readUInt16BE(i + 2)
  }
  throw new Error('JPEG has no frame header')
}

async function download(name, url) {
  const bytes = Buffer.from(await (await get(url)).arrayBuffer())
  jpegWidth(bytes) // rejects HTML error pages before anything is written
  writeFileSync(join(OUT, `${name}.jpg`), bytes)
  console.log(`downloaded ${name}.jpg`)
}

mkdirSync(OUT, { recursive: true })
for (const [name, file] of Object.entries(RENDERS)) await download(name, higgs(file))
copyFileSync(join(OUT, 'pkg-01-seats-floor.jpg'), join(OUT, 'after-rlw.jpg'))

const credits = {}
const text = (value = '') => value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
for (const [name, title] of Object.entries(COMMONS)) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1920`
  const info = Object.values((await (await get(api)).json()).query.pages)[0].imageinfo?.[0]
  if (!info) throw new Error(`Not found on Commons: ${title}`)
  await sleep(2000)
  await download(name, info.thumburl)
  credits[name] = {
    author: text(info.extmetadata.Artist?.value) || 'Unknown author',
    license: info.extmetadata.LicenseShortName.value,
    licenseUrl: info.extmetadata.LicenseUrl?.value ?? '',
    source: info.descriptionurl,
  }
  await sleep(2000)
}
writeFileSync(join(ROOT, 'src/lib/photo-credits.json'), `${JSON.stringify(credits, null, 2)}\n`)
writeFileSync(
  join(OUT, 'CREDITS.md'),
  `# Photo credits\n\nResized from the originals on Wikimedia Commons.\n\n${Object.entries(credits)
    .map(([name, c]) => `- \`${name}.jpg\`: ${c.author}, [${c.license}](${c.licenseUrl}), [source](${c.source})`)
    .join('\n')}\n`,
)

execFileSync(process.execPath, [join(ROOT, 'scripts/build-assets.mjs')], { stdio: 'inherit' })

console.log('\nfile                               size    width')
let bad = 0
for (const file of readdirSync(OUT).filter((f) => f.endsWith('.jpg')).sort()) {
  const bytes = readFileSync(join(OUT, file))
  const width = jpegWidth(bytes)
  const ok = bytes.length > 80 * 1024 && width >= 1600
  if (!ok) bad++
  console.log(`${file.padEnd(32)} ${String(Math.round(bytes.length / 1024)).padStart(5)} KB  ${width}px ${ok ? '' : '  <-- FAILS'}`)
}
if (bad) process.exit(1)
