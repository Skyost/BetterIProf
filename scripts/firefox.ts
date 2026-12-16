import manifest from '../extension/manifest.json' with { type: 'json' }
import { forgeProject } from '../extension/updates.ts'

// Keep both IDs stable so Mozilla can sign the same version on both channels.
const ids = {
  forge: '{7861ac59-8365-4465-94cb-b239e94f1984}',
  store: '{50a5ed23-259f-4386-b308-ba2c3bbf634c}'
}

export const updateUrl = `${forgeProject}/releases/permalink/latest/downloads/updates.json`

export function firefoxSettings(channel: keyof typeof ids) {
  return {
    action: { ...manifest.action, default_area: 'menupanel' },
    browser_specific_settings: {
      gecko_android: { strict_min_version: '142.0' },
      gecko: {
        id: ids[channel],
        strict_min_version: '140.0',
        data_collection_permissions: { required: ['none'] },
        ...(channel === 'forge' && { update_url: updateUrl })
      }
    }
  }
}
