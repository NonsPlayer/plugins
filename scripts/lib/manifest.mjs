import semver from 'semver'
import { assertSafeRelativePath } from './paths.mjs'

const ID_PATTERN = /^[a-z][a-z0-9-]{0,63}$/
const PUBLIC_LINK_PATTERN = /^https?:\/\/\S+$/

export function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringList(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

function validateAttribution(manifest, errors) {
  const authors = manifest.authors
  if (!Array.isArray(authors) || authors.length === 0 || authors.length > 8) {
    errors.push('manifest.authors must contain 1 to 8 authors')
  } else {
    for (const author of authors) {
      if (
        !isPlainObject(author) ||
        typeof author.name !== 'string' ||
        author.name.trim().length === 0 ||
        author.name.length > 128
      ) {
        errors.push('manifest.authors[].name must be a non-empty string of at most 128 characters')
      }
      const link = isPlainObject(author) ? author.link : undefined
      if (
        link !== undefined &&
        (typeof link !== 'string' || link.length > 2048 || !PUBLIC_LINK_PATTERN.test(link))
      ) {
        errors.push('manifest.authors[].link must be a public HTTP(S) URL')
      }
    }
  }
  if (
    typeof manifest.repository !== 'string' ||
    manifest.repository.length > 2048 ||
    !PUBLIC_LINK_PATTERN.test(manifest.repository)
  ) {
    errors.push('manifest.repository must be a public HTTP(S) URL')
  }
}

export function validateManifest(manifest, expectedId) {
  const errors = []
  if (!isPlainObject(manifest)) {
    return ['manifest must be a JSON object']
  }

  if (typeof manifest.id !== 'string' || !ID_PATTERN.test(manifest.id)) {
    errors.push('manifest.id must match ^[a-z][a-z0-9-]{0,63}$')
  } else if (expectedId && manifest.id !== expectedId) {
    errors.push(`manifest.id ${manifest.id} does not match registration id ${expectedId}`)
  }

  if (typeof manifest.name !== 'string' || manifest.name.trim().length === 0) {
    errors.push('manifest.name is required')
  }

  if (typeof manifest.version !== 'string' || semver.valid(manifest.version) === null) {
    errors.push('manifest.version must be a valid SemVer')
  }
  validateAttribution(manifest, errors)

  if (manifest.description !== undefined) {
    if (typeof manifest.description !== 'string' || manifest.description.length === 0 || manifest.description.length > 1024) {
      errors.push('manifest.description must be a non-empty string of at most 1024 characters')
    }
  }

  if (!Array.isArray(manifest.permissions) || !manifest.permissions.every((permission) => typeof permission === 'string')) {
    errors.push('manifest.permissions must be an array of strings')
  }

  if (!isPlainObject(manifest.engines)) {
    errors.push('manifest.engines is required')
  } else {
    for (const key of ['app', 'pluginApi', 'uiApi']) {
      const range = manifest.engines[key]
      if (typeof range !== 'string' || semver.validRange(range) === null) {
        errors.push(`manifest.engines.${key} must be a valid SemVer range`)
      }
    }
  }

  if (!manifest.backend && !manifest.frontend) {
    errors.push('manifest must declare backend or frontend')
  }

  for (const key of ['backend', 'frontend']) {
    if (manifest[key] === undefined) continue
    if (typeof manifest[key] !== 'string') {
      errors.push(`manifest.${key} must be a string`)
      continue
    }
    if (key === 'backend' && !manifest[key].endsWith('.wasm') && !manifest[key].endsWith('.js')) {
      errors.push('manifest.backend must end with .wasm or .js')
    }
    if (key === 'frontend' && !manifest[key].endsWith('.mjs')) {
      errors.push('manifest.frontend must end with .mjs')
    }
    try {
      assertSafeRelativePath(manifest[key], `manifest.${key}`)
    } catch (error) {
      errors.push(error.message)
    }
  }

  for (const key of ['fileRoots', 'ipcChannels', 'processPrograms']) {
    if (manifest[key] === undefined) continue
    if (!Array.isArray(manifest[key]) || !manifest[key].every((value) => typeof value === 'string')) {
      errors.push(`manifest.${key} must be an array of strings`)
    }
  }

  if (Array.isArray(manifest.permissions)) {
    const hasIpc = manifest.permissions.includes('ipc:connect')
    const hasIpcChannels = Array.isArray(manifest.ipcChannels) && manifest.ipcChannels.length > 0
    if (hasIpc && !hasIpcChannels) {
      errors.push('manifest.ipcChannels must be non-empty when ipc:connect is declared')
    }
    if (hasIpcChannels && !hasIpc) {
      errors.push('manifest.ipcChannels requires ipc:connect permission')
    }

    const hasSpawn = manifest.permissions.includes('process:spawn')
    const hasProcessPrograms =
      Array.isArray(manifest.processPrograms) && manifest.processPrograms.length > 0
    if (hasSpawn && !hasProcessPrograms) {
      errors.push('manifest.processPrograms must be non-empty when process:spawn is declared')
    }
    if (hasProcessPrograms && !hasSpawn) {
      errors.push('manifest.processPrograms requires process:spawn permission')
    }
  }

  return errors
}

export function manifestSummary(manifest) {
  return {
    id: manifest.id,
    name: manifest.name,
    version: manifest.version,
    description: manifest.description ?? null,
    permissions: manifest.permissions,
    fileRoots: manifest.fileRoots ?? null,
    ipcChannels: manifest.ipcChannels ?? null,
    processPrograms: manifest.processPrograms ?? null,
    engines: manifest.engines,
    backend: manifest.backend ?? null,
    frontend: manifest.frontend ?? null,
  }
}

export function adapterDescriptor(manifest) {
  if (!isPlainObject(manifest)) return null
  if (isPlainObject(manifest.descriptor)) {
    return { kind: 'platform', value: manifest.descriptor, id: manifest.descriptor.source }
  }
  if (isPlainObject(manifest.resourceProvider)) {
    return { kind: 'provider', value: manifest.resourceProvider, id: manifest.resourceProvider.id }
  }
  return null
}

const SETTING_KEY_PATTERN = /^[a-z0-9-]{1,64}$/
const SETTING_EDITOR_KINDS = new Set([
  'text',
  'textarea',
  'number',
  'slider',
  'switch',
  'select',
  'multiselect',
  'color',
])

function validateAdapterSettings(settings, errors) {
  if (settings === undefined) return
  if (!isPlainObject(settings)) {
    errors.push('manifest.settings must be an object')
    return
  }
  if (settings.version !== 1) {
    errors.push('manifest.settings.version must be 1')
  }
  if (!Array.isArray(settings.fields) || settings.fields.length === 0 || settings.fields.length > 64) {
    errors.push('manifest.settings.fields must contain 1 to 64 fields')
    return
  }
  const seenKeys = new Set()
  for (const field of settings.fields) {
    if (!isPlainObject(field)) {
      errors.push('manifest.settings.fields[] must be an object')
      continue
    }
    if (typeof field.key !== 'string' || !SETTING_KEY_PATTERN.test(field.key)) {
      errors.push('manifest.settings.fields[].key must match ^[a-z0-9-]{1,64}$')
    } else if (seenKeys.has(field.key)) {
      errors.push(`manifest.settings.fields contains duplicate key ${field.key}`)
    } else {
      seenKeys.add(field.key)
    }
    if (typeof field.title !== 'string' || field.title.trim().length === 0 || field.title.length > 128) {
      errors.push('manifest.settings.fields[].title must be a non-empty string of at most 128 characters')
    }
    if (!isPlainObject(field.schema)) {
      errors.push(`manifest.settings.${field.key ?? '?'}.schema must be an object`)
    }
    if (!Object.hasOwn(field, 'default')) {
      errors.push(`manifest.settings.${field.key ?? '?'}.default is required`)
    }
    if (field.apply !== undefined && field.apply !== 'live') {
      errors.push(`manifest.settings.${field.key ?? '?'}.apply must be "live"`)
    }
    if (!isPlainObject(field.editor) || !SETTING_EDITOR_KINDS.has(field.editor.kind)) {
      errors.push(`manifest.settings.${field.key ?? '?'}.editor.kind is invalid`)
    }
  }
}

export function validateAdapterManifest(manifest, expectedId) {
  if (!isPlainObject(manifest)) return ['manifest must be a JSON object']

  const errors = []
  if (typeof manifest.version !== 'string' || semver.valid(manifest.version) === null) {
    errors.push('manifest.version must be a valid SemVer')
  }
  validateAttribution(manifest, errors)

  const hasDescriptor = isPlainObject(manifest.descriptor)
  const hasProvider = isPlainObject(manifest.resourceProvider)
  if (hasDescriptor === hasProvider) {
    errors.push('manifest must declare exactly one of descriptor or resourceProvider')
    return errors
  }

  const descriptor = adapterDescriptor(manifest)
  if (typeof descriptor.id !== 'string' || !ID_PATTERN.test(descriptor.id)) {
    errors.push(`${hasDescriptor ? 'descriptor.source' : 'resourceProvider.id'} must match ^[a-z][a-z0-9-]{0,63}$`)
  } else {
    if (hasDescriptor && descriptor.id === 'local') {
      errors.push('descriptor.source must not be local')
    }
    if (hasProvider && (descriptor.id === 'local' || descriptor.id === 'official')) {
      errors.push('resourceProvider.id must not be local or official')
    }
    if (expectedId && descriptor.id !== expectedId) {
      errors.push(`adapter id ${descriptor.id} does not match registration id ${expectedId}`)
    }
  }

  const value = descriptor.value
  if (typeof value.displayName !== 'string' || value.displayName.trim().length === 0) {
    errors.push('adapter displayName is required')
  }
  if (value.description !== undefined && value.description !== null) {
    if (
      typeof value.description !== 'string' ||
      value.description.trim().length === 0 ||
      value.description.length > 1024
    ) {
      errors.push('adapter description must be a non-empty string of at most 1024 characters')
    }
  }
  if (!Number.isInteger(value.contractVersion) || value.contractVersion < 1) {
    errors.push('adapter contractVersion must be a positive integer')
  }
  for (const key of ['platforms', 'searchPlatforms']) {
    if (value[key] === undefined) continue
    if (!Array.isArray(value[key]) || !value[key].every((item) => typeof item === 'string')) {
      errors.push(`adapter ${key} must be an array of strings`)
    }
  }
  if (hasProvider) {
    if (!Array.isArray(value.platforms) || value.platforms.length === 0 || value.platforms.length > 16) {
      errors.push('resourceProvider.platforms must contain 1 to 16 platforms')
    } else {
      if (value.platforms.includes('local')) {
        errors.push('resourceProvider.platforms must not include local')
      }
      if (Array.isArray(value.searchPlatforms)) {
        const supported = new Set(value.platforms)
        for (const platform of value.searchPlatforms) {
          if (!supported.has(platform)) {
            errors.push(`resourceProvider.searchPlatforms entry ${platform} must be listed in platforms`)
          }
        }
      }
    }
    if (manifest.connectionMethods !== undefined) {
      errors.push('resourceProvider manifest must not declare connectionMethods')
    }
  } else if (manifest.connectionMethods !== undefined) {
    if (!Array.isArray(manifest.connectionMethods) || manifest.connectionMethods.length > 8) {
      errors.push('manifest.connectionMethods must be an array of at most 8 login methods')
    } else if (
      manifest.connectionMethods.length > 0 &&
      (!Array.isArray(value.capabilities) || !value.capabilities.includes('account'))
    ) {
      errors.push('manifest.connectionMethods requires account capability')
    }
  }

  validateAdapterSettings(manifest.settings, errors)

  if (manifest.lifecycle !== undefined && manifest.lifecycle !== 'pooled' && manifest.lifecycle !== 'persistent') {
    errors.push('manifest.lifecycle must be "pooled" or "persistent"')
  }

  if (!isPlainObject(manifest.permissions)) {
    errors.push('manifest.permissions is required')
  } else {
    if (typeof manifest.permissions.state !== 'boolean') {
      errors.push('manifest.permissions.state must be a boolean')
    }
    if (typeof manifest.permissions.credentials !== 'boolean') {
      errors.push('manifest.permissions.credentials must be a boolean')
    }
    if (manifest.permissions.system !== undefined && typeof manifest.permissions.system !== 'boolean') {
      errors.push('manifest.permissions.system must be a boolean when declared')
    }
    if (hasProvider && manifest.permissions.credentials === true) {
      errors.push('resourceProvider cannot request permissions.credentials')
    }
  }

  return errors
}

export function adapterSummary(manifest) {
  const descriptor = adapterDescriptor(manifest)
  const value = descriptor.value
  const permissions = isPlainObject(manifest.permissions) ? manifest.permissions : {}
  return {
    id: descriptor.id,
    name: value.displayName,
    version: manifest.version,
    description: value.description ?? null,
    contractVersion: value.contractVersion,
    platforms: stringList(value.platforms),
    searchPlatforms: stringList(value.searchPlatforms),
    permissions: {
      system: permissions.system === true,
      state: permissions.state === true,
      credentials: permissions.credentials === true,
    },
  }
}

export function validateSourceManifest(manifest, expectedId) {
  if (!isPlainObject(manifest)) return ['manifest must be a JSON object']
  const errors = []
  if (typeof manifest.version !== 'string' || semver.valid(manifest.version) === null) {
    errors.push('manifest.version must be a valid SemVer')
  }
  validateAttribution(manifest, errors)
  if (!isPlainObject(manifest.source)) return [...errors, 'manifest.source is required']
  if (typeof manifest.source.id !== 'string' || !ID_PATTERN.test(manifest.source.id)) {
    errors.push('source.id must match ^[a-z][a-z0-9-]{0,63}$')
  } else if (expectedId && manifest.source.id !== expectedId) {
    errors.push(`source id ${manifest.source.id} does not match registration id ${expectedId}`)
  }
  if (typeof manifest.source.name !== 'string' || !manifest.source.name.trim()) {
    errors.push('source.name is required')
  }
  if (manifest.source.description !== undefined && (
    typeof manifest.source.description !== 'string' ||
    !manifest.source.description.trim() || manifest.source.description.length > 1024
  )) {
    errors.push('source.description must be a non-empty string of at most 1024 characters')
  }
  if (manifest.descriptor !== undefined || manifest.resourceProvider !== undefined) {
    errors.push('source manifest must not declare descriptor or resourceProvider')
  }
  return errors
}

export function sourceSummary(manifest) {
  return {
    id: manifest.source.id,
    name: manifest.source.name,
    version: manifest.version,
    description: manifest.source.description ?? null,
    distribution: 'source',
    installable: false,
  }
}
