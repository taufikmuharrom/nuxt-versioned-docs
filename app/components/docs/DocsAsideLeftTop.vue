<script setup lang="ts">
// Overrides the Docus component: adds the version switcher above the sidebar.
const { subNavigationMode, sections } = useSubNavigation()
</script>

<template>
  <div>
    <VersionSwitcher />

    <div
      v-if="subNavigationMode === 'aside'"
      class="mb-2"
    >
      <UPageAnchors :links="sections" />
      <USeparator
        type="dashed"
        class="my-4"
      />
    </div>
  </div>
</template>
