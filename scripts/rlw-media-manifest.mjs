/** Lists the optional media you have dropped into public/rlw-media/ so the site knows which slots are filled (no 404 probing). */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('../public/rlw-media/', import.meta.url))
mkdirSync(dir, { recursive: true })
const files = readdirSync(dir).filter((f) => /\.(png|jpe?g|webp|mp4|webm)$/i.test(f)).sort()
writeFileSync(`${dir}media.json`, JSON.stringify({ files }, null, 2) + '\n')
console.log(`rlw-media: ${files.length} file${files.length === 1 ? '' : 's'} listed${files.length ? ': ' + files.join(', ') : ''}`)
