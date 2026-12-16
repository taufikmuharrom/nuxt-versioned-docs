import type { ContentNavigationItem } from '@nuxt/content'

// useSubNavigation, getFirstPagePath and flattenNavigation are auto-imported from the Docus layer.

// A version folder is named like "v1.3.2" (patch-level versions).
const VERSION_RE = /^v\d+(?:\.\d+){0,2}$/

export interface DocVersion {
  label: string
  path: string
  item: ContentNavigationItem
}

function lastSegment(path: string) {
  return path.split('/').filter(Boolean).pop() || ''
}

function compareVersions(a: string, b: string) {
  const pa = a.slice(1).split('.').map(Number)
  const pb = b.slice(1).split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pb[i] ?? 0) - (pa[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

export function isVersionItem(item: ContentNavigationItem) {
  return VERSION_RE.test(lastSegment(item.path))
}

/**
 * Versions of the module (top-level section) the reader is in,
 * newest first, plus the version being viewed.
 */
export function useDocVersions() {
  const route = useRoute()
  const { currentSection } = useSubNavigation()

  const versions = computed<DocVersion[]>(() => {
    const children = currentSection.value?.children || []
    return children
      .filter(isVersionItem)
      .map(item => ({ label: lastSegment(item.path), path: item.path, item }))
      .sort((a, b) => compareVersions(a.label, b.label))
  })

  const latest = computed(() => versions.value[0])

  // Version in the URL, or undefined on a shared (unversioned) page.
  const current = computed(() => versions.value.find(v =>
    route.path === v.path || route.path.startsWith(v.path + '/'),
  ))

  const active = computed(() => current.value || latest.value)

  const isOutdated = computed(() =>
    !!current.value && !!latest.value && current.value.path !== latest.value.path,
  )

  /** Same page in another version, or that version's first page if it does not exist there. */
  function pathFor(target: DocVersion) {
    if (current.value) {
      const candidate = route.path.replace(current.value.path, target.path)
      const pages = flattenNavigation(target.item.children)
      if (pages.some(p => p.path === candidate)) return candidate
    }
    return getFirstPagePath(target.item)
  }

  return { versions, latest, current, active, isOutdated, pathFor }
}
