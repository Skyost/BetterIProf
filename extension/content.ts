import { enhance } from './page.ts'
import { readPreferences } from './preferences.ts'

async function refresh() {
  enhance(await readPreferences())
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && ('enabled' in changes || 'theme' in changes)) {
    void refresh()
  }
})
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    void refresh()
  }
})
void refresh()
