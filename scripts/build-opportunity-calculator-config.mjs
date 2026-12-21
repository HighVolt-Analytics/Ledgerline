import { mkdir, writeFile } from 'node:fs/promises'

const apiBase = String(process.env.VITE_BOOKING_V2_API_BASE || '').trim().replace(/\/+$/, '')
const turnstileSiteKey = String(process.env.VITE_TURNSTILE_SITE_KEY || '').trim()
const out = new URL('../dist/opportunity-calculator/runtime-config.js', import.meta.url)
await mkdir(new URL('../dist/opportunity-calculator/', import.meta.url), { recursive: true })
await writeFile(out, `window.LEDGERLINE_CALCULATOR_CONFIG = Object.freeze(${JSON.stringify({ apiBase, turnstileSiteKey })});\n`, 'utf8')
