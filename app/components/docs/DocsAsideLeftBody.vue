<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'

// Overrides the Docus component: for a versioned module, the sidebar shows
// only the pages of the active version, plus the module's shared pages
// (folders that are not versions, e.g. Help).
const { sidebarNavigation } = useSubNavigation()
const { versions, active } = useDocVersions()

const navigation = computed<ContentNavigationItem[]>(() => {
  const items = sidebarNavigation.value || []
  if (!versions.value.length) return items

  const shared = items.filter(item => !isVersionItem(item))
  return [...(active.value?.item.children || []), ...shared]
})

const contentNavVariants = useUIConfig('contentNavigation')
</script>

<template>
  <UContentNavigation
    :collapsible="false"
    :highlight="contentNavVariants.highlight ?? true"
    :highlight-color="contentNavVariants.highlightColor"
    :variant="contentNavVariants.variant ?? 'link'"
    :color="contentNavVariants.color"
    :navigation="navigation"
  />
</template>
