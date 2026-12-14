export const themes = ['system', 'light', 'dark'] as const
export type Theme = typeof themes[number]

export interface Preferences {
  enabled: boolean
  theme: Theme
}

export const defaults: Preferences = { enabled: true, theme: 'system' }

export async function readPreferences(): Promise<Preferences> {
  const values = await chrome.storage.local.get({ ...defaults })
  return {
    enabled: values.enabled !== false,
    theme: themes.find(theme => theme === values.theme) ?? defaults.theme
  }
}
