<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

// Writer area. Sign in with Better Auth, then open the Nuxt Studio editor.
definePageMeta({
  // Not part of the localized docs: served at /admin only.
  i18n: false,
  layout: false,
  header: false,
  footer: false,
})

useSeoMeta({ title: 'Admin', robots: 'noindex, nofollow' })

const session = authClient.useSession()
const toast = useToast()

const state = reactive({ email: '', password: '' })
const signingIn = ref(false)
const openingEditor = ref(false)

const modules = [
  { label: 'Admin Console', icon: 'i-lucide-shield-check', versions: ['v1.3.2', 'v1.3.1'], to: '/en/admin-console/v1.3.2/overview' },
  { label: 'Data Pipeline', icon: 'i-lucide-workflow', versions: ['v3.0.0', 'v2.3.2'], to: '/en/data-pipeline/v3.0.0/overview' },
  { label: 'Release Notes', icon: 'i-lucide-scroll-text', versions: [], to: '/en/release-notes/all-releases' },
]

const repo = 'https://github.com/taufikmuharrom/nuxt-versioned-docs'

function validate(s: typeof state) {
  const errors = []
  if (!s.email) errors.push({ name: 'email', message: 'Email is required' })
  if (!s.password) errors.push({ name: 'password', message: 'Password is required' })
  return errors
}

async function signIn(event: FormSubmitEvent<typeof state>) {
  signingIn.value = true
  const { error } = await authClient.signIn.email({ email: event.data.email, password: event.data.password })
  signingIn.value = false
  if (error) {
    toast.add({ title: 'Sign-in failed', description: error.message || 'Check your email and password.', color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }
  state.password = ''
}

async function openEditor(path = '/en') {
  openingEditor.value = true
  try {
    await $fetch('/api/admin/editor', { method: 'POST' })
    // Studio activates on the next full page load.
    window.location.href = path
  }
  catch (error) {
    openingEditor.value = false
    const message = (error as { data?: { message?: string } }).data?.message
    toast.add({ title: 'Could not open the editor', description: message || 'Please try again.', color: 'error', icon: 'i-lucide-circle-alert' })
  }
}

async function signOut() {
  await $fetch('/api/admin/editor-logout', { method: 'POST' }).catch(() => {})
  await authClient.signOut()
}
</script>

<template>
  <div class="min-h-svh bg-default">
    <header class="border-b border-default bg-white dark:bg-elevated">
      <UContainer class="flex h-16 items-center justify-between">
        <NuxtLink
          to="/en"
          class="flex items-center gap-2 font-semibold text-highlighted"
        >
          <UIcon
            name="i-lucide-book-open-text"
            class="size-5 text-primary"
          />
          Versioned Docs
          <UBadge
            label="Admin"
            variant="subtle"
            class="rounded-full"
          />
        </NuxtLink>

        <div
          v-if="session.data"
          class="flex items-center gap-3"
        >
          <span class="hidden text-sm text-muted sm:inline">{{ session.data.user.email }}</span>
          <UButton
            label="Sign out"
            color="primary"
            variant="outline"
            icon="i-lucide-log-out"
            @click="signOut"
          />
        </div>
      </UContainer>
    </header>

    <UContainer class="py-12 sm:py-16">
      <!-- Loading -->
      <div
        v-if="session.isPending"
        class="flex justify-center py-24"
      >
        <UIcon
          name="i-lucide-loader-circle"
          class="size-8 animate-spin text-primary"
        />
      </div>

      <!-- Sign in -->
      <div
        v-else-if="!session.data"
        class="mx-auto max-w-md"
      >
        <UBadge
          label="WRITER AREA"
          variant="outline"
          class="mb-6 rounded-full px-4 py-1.5 tracking-wide"
        />
        <h1 class="text-3xl font-semibold text-highlighted sm:text-4xl">
          Write the docs,
          <span class="block text-primary">ship every version.</span>
        </h1>
        <p class="mt-4 text-muted">
          Sign in to edit pages, add versions and publish release notes. Every change is saved to GitHub.
        </p>

        <UCard class="mt-8">
          <UForm
            :state="state"
            :validate="validate"
            class="flex flex-col gap-4"
            @submit="signIn"
          >
            <UFormField
              label="Email"
              name="email"
            >
              <UInput
                v-model="state.email"
                type="email"
                autocomplete="username"
                placeholder="you@example.com"
                class="w-full"
                size="lg"
              />
            </UFormField>
            <UFormField
              label="Password"
              name="password"
            >
              <UInput
                v-model="state.password"
                type="password"
                autocomplete="current-password"
                class="w-full"
                size="lg"
              />
            </UFormField>
            <UButton
              type="submit"
              label="Sign in"
              size="lg"
              block
              :loading="signingIn"
            />
          </UForm>
        </UCard>
        <p class="mt-4 text-center text-xs text-dimmed">
          Accounts are created by an administrator. There is no public sign-up.
        </p>
      </div>

      <!-- Dashboard -->
      <div v-else>
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="text-sm font-medium uppercase tracking-wide text-primary">
              Welcome back
            </p>
            <h1 class="mt-1 text-3xl font-semibold text-highlighted">
              {{ session.data.user.name }}
            </h1>
            <p class="mt-2 text-muted">
              Open the editor to change any page. Changes are committed to the repository.
            </p>
          </div>
          <UButton
            label="Open editor"
            icon="i-lucide-pencil-line"
            size="xl"
            :loading="openingEditor"
            @click="openEditor()"
          />
        </div>

        <div class="mt-10 grid gap-4 md:grid-cols-3">
          <UCard
            v-for="m in modules"
            :key="m.label"
          >
            <div class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                :name="m.icon"
                class="size-5 text-primary"
              />
              {{ m.label }}
            </div>
            <div class="mt-3 flex flex-wrap gap-2">
              <UBadge
                v-for="(v, i) in m.versions"
                :key="v"
                :label="i === 0 ? `${v} · latest` : v"
                :variant="i === 0 ? 'solid' : 'subtle'"
              />
              <span
                v-if="!m.versions.length"
                class="text-sm text-muted"
              >YAML in content/releases</span>
            </div>
            <div class="mt-4 flex gap-2">
              <UButton
                label="Edit"
                size="sm"
                variant="outline"
                icon="i-lucide-pencil"
                @click="openEditor(m.to)"
              />
              <UButton
                label="View"
                size="sm"
                variant="ghost"
                color="neutral"
                :to="m.to"
              />
            </div>
          </UCard>
        </div>

        <UCard class="mt-6">
          <div class="flex items-center gap-2 font-semibold text-highlighted">
            <UIcon
              name="i-lucide-terminal"
              class="size-5 text-primary"
            />
            New patch version
          </div>
          <p class="mt-2 text-sm text-muted">
            A new version copies the latest version folder of a module. Run it in the repository, then edit the pages that changed:
          </p>
          <pre class="mt-3 overflow-x-auto rounded-md bg-elevated p-3 text-sm"><code>pnpm docs:version admin-console v1.3.3</code></pre>
          <UButton
            class="mt-4"
            label="Open repository"
            variant="link"
            icon="i-simple-icons-github"
            :to="repo"
            target="_blank"
          />
        </UCard>
      </div>
    </UContainer>
  </div>
</template>
