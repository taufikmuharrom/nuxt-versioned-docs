<script setup lang="ts">
// Renders release notes from content/releases/*.yml.
// Usage in Markdown:
//   ::release-notes
//   ::
//   ::release-notes{module="admin-console"}   (changelog of one module)
//   ::
const props = defineProps<{ module?: string }>()

const { locale } = useDocusI18n()

const { data: releases } = await useAsyncData(`releases-${props.module || 'all'}`, () =>
  queryCollection('releases').order('date', 'DESC').all(),
)

const t = computed(() => locale.value === 'id'
  ? { breaking: 'Perubahan yang merusak kompatibilitas', features: 'Fitur & Peningkatan Baru', fixes: 'Perbaikan Bug', none: 'Tidak ada perubahan yang merusak kompatibilitas.' }
  : { breaking: 'Breaking Changes', features: 'New Features & Improvements', fixes: 'Bug Fixes', none: 'No breaking changes in this release.' })

const visible = computed(() => (releases.value || [])
  .map(r => ({ ...r, modules: r.modules.filter(m => !props.module || m.module === props.module) }))
  .filter(r => r.modules.length))

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(locale.value === 'id' ? 'id-ID' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}
</script>

<template>
  <div class="flex flex-col gap-10">
    <section
      v-for="release in visible"
      :key="release.date"
    >
      <h2
        :id="release.date"
        class="text-xl font-bold mb-1"
      >
        {{ formatDate(release.date) }}
      </h2>
      <p
        v-if="release.summary && !module"
        class="text-muted mb-4"
      >
        {{ release.summary }}
      </p>

      <div
        v-for="m in release.modules"
        :key="m.module + m.version"
        class="mt-4 rounded-md border border-default p-4"
      >
        <div class="flex items-center gap-2 mb-3">
          <span class="font-semibold">{{ m.name }}</span>
          <UBadge
            :label="`v${m.version}`"
            variant="subtle"
          />
        </div>

        <p class="text-sm font-medium">
          {{ t.breaking }}
        </p>
        <ul
          v-if="m.breaking.length"
          class="list-disc pl-5 text-sm mb-3"
        >
          <li
            v-for="item in m.breaking"
            :key="item"
          >
            {{ item }}
          </li>
        </ul>
        <p
          v-else
          class="text-sm text-muted mb-3"
        >
          {{ t.none }}
        </p>

        <template v-if="m.features.length">
          <p class="text-sm font-medium">
            {{ t.features }}
          </p>
          <ul class="list-disc pl-5 text-sm mb-3">
            <li
              v-for="item in m.features"
              :key="item"
            >
              {{ item }}
            </li>
          </ul>
        </template>

        <template v-if="m.fixes.length">
          <p class="text-sm font-medium">
            {{ t.fixes }}
          </p>
          <ul class="list-disc pl-5 text-sm">
            <li
              v-for="item in m.fixes"
              :key="item"
            >
              {{ item }}
            </li>
          </ul>
        </template>
      </div>
    </section>
  </div>
</template>
