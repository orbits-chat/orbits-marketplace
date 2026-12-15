// SPDX-License-Identifier: Apache-2.0
// Builds the global index from apps.json: fetches every manifest, checks it with the rules space servers apply
// (docs/marketplace.md in space-new-backend), and writes dist/catalog.json with a snapshot of each manifest.
//   node scripts/build.mjs            fetch and build
//   node scripts/build.mjs --offline  only check apps.json itself (pull requests before the app is live)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const offline = process.argv.includes('--offline')
const allowLocal = process.argv.includes('--allow-localhost') // testing against a local space-apps
const SCOPES = new Set(['workspace:admin', 'members:invite', 'members:remove', 'channels:create', 'channels:manage', 'messages:moderate'])
const ID = /^[a-z0-9]+(\.[a-z0-9-]+)+$/

const problems = []
const { apps } = JSON.parse(readFileSync('apps.json', 'utf8'))
const seen = new Set()
for (const entry of apps) {
  const where = entry.manifest_url ?? '(no manifest_url)'
  const keys = Object.keys(entry).filter(k => !['manifest_url', 'verified', 'featured'].includes(k))
  if (keys.length) problems.push(`${where}: unknown fields ${keys.join(', ')}`)
  if (typeof entry.verified !== 'boolean' || typeof entry.featured !== 'boolean') problems.push(`${where}: verified and featured must be true or false`)
  if (seen.has(where)) problems.push(`${where}: listed twice`)
  seen.add(where)
  if (!isAllowedUrl(where, { https: true })) problems.push(`${where}: manifest_url must be https`)
}

const out = []
if (!offline && !problems.length) {
  const ids = new Set()
  for (const entry of apps) {
    try {
      const r = await fetch(entry.manifest_url, { signal: AbortSignal.timeout(15_000), headers: { accept: 'application/json' } })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const manifest = await r.json()
      for (const p of check(entry.manifest_url, manifest)) problems.push(`${entry.manifest_url}: ${p}`)
      if (ids.has(manifest.id)) problems.push(`${entry.manifest_url}: id ${manifest.id} is used by another entry`)
      ids.add(manifest.id)
      out.push({ ...entry, manifest })
    } catch (e) {
      problems.push(`${entry.manifest_url}: could not fetch: ${e.message}`)
    }
  }
}

if (problems.length) { console.error(problems.map(p => `✗ ${p}`).join('\n')); process.exit(1) }
if (offline) { console.log(`apps.json is valid: ${apps.length} apps`); process.exit(0) }
mkdirSync('dist', { recursive: true })
writeFileSync('dist/catalog.json', JSON.stringify({ generated_at: new Date().toISOString(), apps: out }, null, 2) + '\n')
console.log(`dist/catalog.json: ${out.length} apps`)

/** The manifest rules of space servers (Marketplace.validate). */
function check(url, m) {
  const p = []
  if (m.manifest_version !== 1) p.push('manifest_version must be 1')
  if (!ID.test(m.id ?? '')) p.push('id must be a reverse-DNS name')
  if (!(m.name?.trim().length >= 1 && m.name.trim().length <= 60)) p.push('name must be 1 to 60 characters')
  if ((m.description ?? '').length > 500) p.push('description is too long')
  if (!Array.isArray(m.redirect_uris) || m.redirect_uris.length < 1 || m.redirect_uris.length > 10) p.push('1 to 10 redirect_uris')
  for (const u of m.redirect_uris ?? []) if (!isAllowedUrl(u, { https: true, localhost: true }) || u.includes('#')) p.push(`redirect ${u} must be https (or http on localhost)`)
  if (!Array.isArray(m.scopes) || !m.scopes.length || !m.scopes.every(s => SCOPES.has(s))) p.push('scopes must be workspace scopes')
  const origin = new URL(url).origin
  for (const u of [...(m.redirect_uris ?? []), m.install_url, m.webhook_url].filter(Boolean)) {
    if (new URL(u).origin !== origin) p.push(`${u} is not on the manifest's origin ${origin}`)
  }
  if (!m.install_url) p.push('install_url is required to be listed')
  if (Buffer.from(m.registration_key ?? '', 'base64').length !== 32) p.push('registration_key must be a base64 Ed25519 public key')
  return p
}

function isAllowedUrl(u, { https, localhost }) {
  try {
    const url = new URL(u)
    if (url.protocol === 'https:') return true
    const local = ['localhost', '127.0.0.1'].includes(url.hostname)
    return url.protocol === 'http:' && local && (localhost || allowLocal)
  } catch { return false }
}
