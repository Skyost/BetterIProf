const forge = 'https://forge.apps.education.fr'
export const forgeProject = `${forge}/api/v4/projects/26044`

export function isNewer(version: string, installed: string) {
  const current = installed.split('.').map(Number)
  for (const [index, part] of version.split('.').entries()) {
    const difference = Number(part) - (current[index] ?? 0)
    if (difference !== 0) {
      return difference > 0
    }
  }
  return false
}

export async function latestRelease() {
  const response = await fetch(`${forgeProject}/releases?per_page=20`, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000)
  })
  if (!response.ok) {
    throw new Error(`La Forge HTTP ${response.status}`)
  }
  const releases = await response.json()
  if (!Array.isArray(releases)) {
    throw new Error('Invalid release list')
  }
  // GitLab lists releases by descending release date, including future releases.
  for (const release of releases) {
    const tag = release?.tag_name
    if (typeof tag === 'string' && /^v?\d+\.\d+\.\d+$/.test(tag) && !release.upcoming_release) {
      return {
        version: tag.replace(/^v/, ''),
        url: `${forge}/hdelaunay/better-iprof/-/releases/${tag}`
      }
    }
  }
  return null
}
