<script setup lang="ts">
const { versions, latest, active, isOutdated, pathFor } = useDocVersions()
const { locale } = useDocusI18n()

const labels = computed(() => locale.value === 'id'
  ? { version: 'Versi', latest: 'terbaru', outdated: 'Anda sedang melihat versi lama.', goLatest: 'Ke versi terbaru' }
  : { version: 'Version', latest: 'latest', outdated: 'You are viewing an older version.', goLatest: 'Go to latest' })

const items = computed(() => versions.value.map(v => ({
  label: v.label + (v.path === latest.value?.path ? ` (${labels.value.latest})` : ''),
  value: v.path,
})))

const selected = computed({
  get: () => active.value?.path,
  set: (path) => {
    const target = versions.value.find(v => v.path === path)
    if (target) navigateTo(pathFor(target))
  },
})
</script>

<template>
  <div
    v-if="versions.length"
    class="mb-4 flex flex-col gap-2"
  >
    <label class="text-xs font-medium text-muted">{{ labels.version }}</label>
    <USelect
      v-model="selected"
      :items="items"
      icon="i-lucide-git-branch"
      class="w-full"
      data-testid="version-switcher"
    />
    <UAlert
      v-if="isOutdated && latest"
      color="warning"
      variant="subtle"
      icon="i-lucide-history"
      :title="labels.outdated"
      :actions="[{ label: labels.goLatest, to: pathFor(latest), color: 'warning', variant: 'outline', size: 'xs' }]"
      :ui="{ title: 'text-xs', actions: 'mt-1' }"
      orientation="vertical"
    />
  </div>
</template>
