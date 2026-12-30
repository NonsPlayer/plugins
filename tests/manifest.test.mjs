import assert from 'node:assert/strict'
import test from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'
import {
  adapterSummary,
  manifestSummary,
  validateAdapterManifest,
  validateManifest,
} from '../scripts/lib/manifest.mjs'
import { readJson } from '../scripts/lib/json.mjs'
import { loadRegistrationValidator } from '../scripts/lib/schema.mjs'

const manifest = {
  id: 'demo-plugin',
  name: 'Demo',
  version: '1.2.3',
  description: 'A demo plugin',
  authors: [{ name: 'Owner', link: 'https://github.com/owner' }],
  repository: 'https://github.com/owner/demo-plugin',
  permissions: ['ui', 'storage'],
  engines: { app: '^1.0.0', pluginApi: '^2.1.0', uiApi: '^2.1.0' },
  frontend: 'ui.mjs',
}

test('accepts a valid manifest', () => {
  assert.deepEqual(validateManifest(manifest, 'demo-plugin'), [])
})

test('rejects an id mismatch', () => {
  assert.match(validateManifest(manifest, 'other-plugin').join('; '), /does not match/)
})

test('rejects an invalid version', () => {
  assert.match(validateManifest({ ...manifest, version: 'one' }).join('; '), /SemVer/)
})

test('requires engines', () => {
  const { engines: _engines, ...rest } = manifest
  assert.match(validateManifest(rest).join('; '), /engines/)
})

test('requires an entry point', () => {
  const { frontend: _frontend, ...rest } = manifest
  assert.match(validateManifest(rest).join('; '), /backend or frontend/)
})

test('requires plugin authors and a public repository', () => {
  const { authors: _authors, ...noAuthors } = manifest
  assert.match(validateManifest(noAuthors).join('; '), /authors/)
  const { repository: _repository, ...noRepository } = manifest
  assert.match(validateManifest(noRepository).join('; '), /repository/)
  assert.match(validateManifest({ ...manifest, authors: [] }).join('; '), /authors/)
  assert.match(validateManifest({ ...manifest, repository: 'file:///repo' }).join('; '), /repository/)
})

test('accepts WASM and QuickJS backends and rejects other extensions', () => {
  assert.deepEqual(validateManifest({ ...manifest, frontend: undefined, backend: 'backend.wasm' }, 'demo-plugin'), [])
  assert.deepEqual(validateManifest({ ...manifest, frontend: undefined, backend: 'backend.js' }, 'demo-plugin'), [])
  assert.match(validateManifest({ ...manifest, frontend: undefined, backend: 'backend.ts' }).join('; '), /\.wasm or \.js/)
})

test('summarizes the manifest', () => {
  const summary = manifestSummary(manifest)
  assert.equal(summary.id, 'demo-plugin')
  assert.equal(summary.frontend, 'ui.mjs')
  assert.deepEqual(summary.permissions, ['ui', 'storage'])
})

const adapterManifest = {
  version: '1.0.0',
  authors: [{ name: 'Owner', link: 'https://github.com/owner' }],
  repository: 'https://github.com/owner/demo-adapter',
  resourceProvider: {
    id: 'demo-adapter',
    displayName: 'Demo Adapter',
    description: 'A demo adapter',
    contractVersion: 1,
    platforms: ['netease'],
    searchPlatforms: [],
  },
  permissions: {
    system: true,
    state: false,
    credentials: false,
  },
}

test('accepts a valid adapter manifest', () => {
  assert.deepEqual(validateAdapterManifest(adapterManifest, 'demo-adapter'), [])
  const summary = adapterSummary(adapterManifest)
  assert.equal(summary.id, 'demo-adapter')
  assert.deepEqual(summary.platforms, ['netease'])
  assert.deepEqual(summary.permissions, { system: true, state: false, credentials: false })
  assert.equal(Object.hasOwn(summary, 'coverHosts'), false)
})

test('accepts a platform descriptor adapter', () => {
  const platform = {
    version: '2.0.0',
    authors: [{ name: 'Owner' }],
    repository: 'https://github.com/owner/demo-platform',
    descriptor: {
      source: 'demo-platform',
      displayName: 'Demo Platform',
      contractVersion: 1,
      platforms: ['demo'],
      capabilities: ['search'],
    },
    permissions: { system: false, state: true, credentials: true },
  }
  assert.deepEqual(validateAdapterManifest(platform, 'demo-platform'), [])
  assert.equal(adapterSummary(platform).id, 'demo-platform')
})

test('accepts legacy adapter host declarations without summarizing them', async () => {
  const legacy = {
    ...adapterManifest,
    resourceProvider: { ...adapterManifest.resourceProvider, coverHosts: ['cdn.example.org'] },
    permissions: {
      ...adapterManifest.permissions,
      httpHosts: ['api.example.org'],
      websocketHosts: ['socket.example.org'],
    },
  }
  assert.deepEqual(validateAdapterManifest(legacy, 'demo-adapter'), [])
  const summary = adapterSummary(legacy)
  assert.equal(Object.hasOwn(summary, 'coverHosts'), false)
  assert.deepEqual(summary.permissions, { system: true, state: false, credentials: false })
  const validator = await loadRegistrationValidator(
    new URL('../schemas/adapter_manifest.schema.json', import.meta.url),
  )
  assert.equal(validator(legacy), true)
})

test('plugin manifest schema rejects network permission and host declarations', async () => {
  const schema = await readJson(
    new URL('../schemas/plugin_manifest.schema.json', import.meta.url),
  )
  const validator = new Ajv2020({ allErrors: true, strict: false }).compile(schema)
  assert.equal(validator(manifest), true)
  assert.equal(validator({ ...manifest, permissions: ['ui', 'http:request'] }), false)
  assert.equal(validator({ ...manifest, httpHosts: ['example.org'] }), false)
})

test('plugin manifest validates ipcChannels, processPrograms, lyrics:read and songMenuHides', async () => {
  const schema = await readJson(
    new URL('../schemas/plugin_manifest.schema.json', import.meta.url),
  )
  const validator = new Ajv2020({ allErrors: true, strict: false }).compile(schema)
  const validRich = {
    ...manifest,
    permissions: ['ui', 'lyrics:read', 'ipc:connect', 'process:spawn'],
    ipcChannels: ['discord-ipc-*'],
    processPrograms: ['ffmpeg'],
    contributes: {
      songMenuHides: ['share', 'download'],
    },
  }
  assert.equal(validator(validRich), true)
  assert.deepEqual(validateManifest(validRich, 'demo-plugin'), [])
  assert.deepEqual(manifestSummary(validRich).ipcChannels, ['discord-ipc-*'])
  assert.deepEqual(manifestSummary(validRich).processPrograms, ['ffmpeg'])

  const missingIpcChannels = { ...manifest, permissions: ['ipc:connect'] }
  assert.equal(validator(missingIpcChannels), false)
  assert.match(validateManifest(missingIpcChannels).join('; '), /ipcChannels/)

  const missingProcessPrograms = { ...manifest, permissions: ['process:spawn'] }
  assert.equal(validator(missingProcessPrograms), false)
  assert.match(validateManifest(missingProcessPrograms).join('; '), /processPrograms/)

  const orphanProcessPrograms = { ...manifest, processPrograms: ['ffmpeg'] }
  assert.equal(validator(orphanProcessPrograms), false)
  assert.match(validateManifest(orphanProcessPrograms).join('; '), /process:spawn/)

  const hideWithoutUi = {
    ...manifest,
    permissions: ['storage'],
    contributes: { songMenuHides: ['share'] },
  }
  assert.equal(validator(hideWithoutUi), false)
})

test('requires an adapter version and a single descriptor', () => {
  const { version: _version, ...noVersion } = adapterManifest
  assert.match(validateAdapterManifest(noVersion).join('; '), /version/)
  const both = {
    ...adapterManifest,
    descriptor: { source: 'demo-adapter', displayName: 'Demo', contractVersion: 1 },
  }
  assert.match(validateAdapterManifest(both).join('; '), /exactly one/)
  assert.match(validateAdapterManifest(adapterManifest, 'other').join('; '), /does not match/)
})

test('requires adapter authors and a public repository', () => {
  const { authors: _authors, ...noAuthors } = adapterManifest
  assert.match(validateAdapterManifest(noAuthors).join('; '), /authors/)
  const { repository: _repository, ...noRepository } = adapterManifest
  assert.match(validateAdapterManifest(noRepository).join('; '), /repository/)
  assert.match(validateAdapterManifest({ ...adapterManifest, authors: [] }).join('; '), /authors/)
  assert.match(validateAdapterManifest({ ...adapterManifest, repository: 'file:///repo' }).join('; '), /repository/)
})

test('adapter manifest schema requires authors and repository and allows optional system & settings', async () => {
  const validator = await loadRegistrationValidator(
    new URL('../schemas/adapter_manifest.schema.json', import.meta.url),
  )
  assert.equal(validator(adapterManifest), true)
  const withoutSystemAndWithSettings = {
    ...adapterManifest,
    permissions: { state: true, credentials: false },
    settings: {
      version: 1,
      fields: [
        {
          key: 'source',
          title: '音源',
          schema: { type: 'string' },
          default: 'auto',
          apply: 'live',
          editor: { kind: 'text' },
        },
      ],
    },
  }
  assert.equal(validator(withoutSystemAndWithSettings), true)
  assert.deepEqual(validateAdapterManifest(withoutSystemAndWithSettings, 'demo-adapter'), [])

  const withNullDescription = {
    ...withoutSystemAndWithSettings,
    resourceProvider: { ...withoutSystemAndWithSettings.resourceProvider, description: null },
  }
  assert.equal(validator(withNullDescription), true)
  assert.deepEqual(validateAdapterManifest(withNullDescription, 'demo-adapter'), [])

  const providerWithCredentials = {
    ...withoutSystemAndWithSettings,
    permissions: { state: true, credentials: true },
  }
  assert.equal(validator(providerWithCredentials), false)
  assert.match(validateAdapterManifest(providerWithCredentials).join('; '), /credentials/)

  const providerBadSearch = {
    ...withoutSystemAndWithSettings,
    resourceProvider: {
      ...withoutSystemAndWithSettings.resourceProvider,
      searchPlatforms: ['qqmusic'],
    },
  }
  assert.match(validateAdapterManifest(providerBadSearch).join('; '), /searchPlatforms/)

  const platformWithConnectionNoAccount = {
    version: '2.0.0',
    authors: [{ name: 'Owner' }],
    repository: 'https://github.com/owner/demo-platform',
    descriptor: {
      source: 'demo-platform',
      displayName: 'Demo Platform',
      contractVersion: 3,
      platforms: ['demo-platform'],
      capabilities: ['search'],
    },
    connectionMethods: [{ id: 'password', label: '账号密码' }],
    permissions: { state: true, credentials: true },
  }
  assert.equal(validator(platformWithConnectionNoAccount), false)
  assert.match(validateAdapterManifest(platformWithConnectionNoAccount).join('; '), /account/)

  const withLifecycle = { ...withoutSystemAndWithSettings, lifecycle: 'persistent' }
  assert.equal(validator(withLifecycle), true)
  assert.deepEqual(validateAdapterManifest(withLifecycle, 'demo-adapter'), [])

  const badLifecycle = { ...withoutSystemAndWithSettings, lifecycle: 'daemon' }
  assert.equal(validator(badLifecycle), false)
  assert.match(validateAdapterManifest(badLifecycle).join('; '), /lifecycle/)

  const { authors: _authors, ...noAuthors } = adapterManifest
  assert.equal(validator(noAuthors), false)
  const { repository: _repository, ...noRepository } = adapterManifest
  assert.equal(validator(noRepository), false)
})
