import { createHash } from 'node:crypto'
import semver from 'semver'
import {
  adapterSummary,
  manifestSummary,
  sourceSummary,
  validateAdapterManifest,
  validateManifest,
  validateSourceManifest,
} from './manifest.mjs'
import { parseGitHubRepository } from './github.mjs'
import { readManifestFromZip } from './zip.mjs'

export const MAX_ASSET_BYTES = 64 * 1024 * 1024

const KINDS = {
  plugin: { validate: validateManifest, summarize: manifestSummary },
  adapter: { validate: validateAdapterManifest, summarize: adapterSummary },
}

export function parseTagVersion(tag, pluginId) {
  if (typeof tag !== 'string') return null
  let value = tag.trim()
  if (value.startsWith(`${pluginId}-`)) {
    value = value.slice(pluginId.length + 1)
  }
  if (value.startsWith('v')) {
    value = value.slice(1)
  }
  return semver.valid(value) === null ? null : value
}

function sameRepository(left, right) {
  try {
    const a = parseGitHubRepository(left)
    const b = parseGitHubRepository(right)
    return a.owner.toLowerCase() === b.owner.toLowerCase() && a.repo.toLowerCase() === b.repo.toLowerCase()
  } catch {
    return false
  }
}

function authorNames(authors) {
  return (authors ?? [])
    .map((author) => (typeof author?.name === 'string' ? author.name.trim() : ''))
    .sort()
}

export function validateRegistrationManifest(registration, manifest) {
  if (!sameRepository(registration.repository, manifest.repository)) {
    throw new Error('manifest.repository does not match registration repository')
  }
  const registered = authorNames(registration.authors)
  const declared = authorNames(manifest.authors)
  if (registered.length !== declared.length || registered.some((name, index) => name !== declared[index])) {
    throw new Error('manifest.authors do not match registration authors')
  }
}

export function pickAsset(release, pluginId) {
  const assets = (release.assets ?? []).filter((asset) => {
    if (typeof asset.name !== 'string' || !asset.name.toLowerCase().endsWith('.zip')) return false
    if (typeof asset.size === 'number' && asset.size > MAX_ASSET_BYTES) return false
    return true
  })
  const preferred = assets.filter((asset) => asset.name.startsWith(`${pluginId}-`) || asset.name === `${pluginId}.zip`)
  return preferred[0] ?? assets[0] ?? null
}

function hash(bytes, algorithm) {
  return createHash(algorithm).update(bytes).digest('hex')
}

function releaseHistoryEntry(candidate) {
  return {
    version: candidate.version,
    tag_name: candidate.release.tag_name,
    url: candidate.release.html_url,
    asset_url: candidate.asset.browser_download_url,
    size: candidate.asset.size ?? null,
    created_at: candidate.release.created_at ?? null,
  }
}

export async function resolveLatestRelease({
  github,
  owner,
  repo,
  pluginId,
  kind = 'plugin',
  distribution = 'component',
  maxReleases = 20,
}) {
  if (!['component', 'source'].includes(distribution) || (kind !== 'adapter' && distribution === 'source')) {
    throw new Error(`unsupported distribution: ${kind}/${distribution}`)
  }
  const spec = kind === 'adapter' && distribution === 'source'
    ? { validate: validateSourceManifest, summarize: sourceSummary }
    : KINDS[kind]
  if (!spec) throw new Error(`unknown package kind: ${kind}`)
  const releases = await github.listReleases(owner, repo)
  const candidates = []
  let totalDownloadCount = 0

  for (const release of releases) {
    if (release.draft || release.prerelease) continue
    const version = parseTagVersion(release.tag_name, pluginId)
    if (version === null) continue
    const asset = pickAsset(release, pluginId)
    if (!asset) continue
    candidates.push({ release, version, asset })
    totalDownloadCount += asset.download_count ?? 0
  }

  candidates.sort((a, b) => semver.rcompare(a.version, b.version))
  const limited = candidates.slice(0, maxReleases)
  const history = limited.map(releaseHistoryEntry)
  const failures = []

  for (const candidate of limited) {
    try {
      const bytes = await github.download(candidate.asset.browser_download_url)
      if (typeof candidate.asset.size === 'number' && bytes.length !== candidate.asset.size) {
        throw new Error(`asset size mismatch: expected ${candidate.asset.size}, got ${bytes.length}`)
      }
      const manifest = readManifestFromZip(bytes)
      const errors = spec.validate(manifest, pluginId)
      if (errors.length > 0) {
        throw new Error(errors.join('; '))
      }
      if (!semver.eq(manifest.version, candidate.version)) {
        throw new Error(`tag version ${candidate.version} does not match manifest version ${manifest.version}`)
      }
      return {
        bytes,
        release: candidate.release,
        version: candidate.version,
        asset: candidate.asset,
        totalDownloadCount,
        manifest,
        summary: spec.summarize(manifest),
        sha256: hash(bytes, 'sha256'),
        md5: hash(bytes, 'md5'),
        history,
      }
    } catch (error) {
      failures.push(`${candidate.release.tag_name}: ${error.message}`)
    }
  }

  const detail = failures.length > 0 ? ` (${failures.join('; ')})` : ''
  throw new Error(`no valid release for ${pluginId}${detail}`)
}
