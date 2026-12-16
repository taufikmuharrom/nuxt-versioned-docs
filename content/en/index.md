---
seo:
  title: Versioned product docs with Nuxt
  description: Proof of concept for per-module, per-patch versioned documentation built with Docus, Nuxt Content and Nuxt Studio.
---

::u-page-hero
#headline
  :::u-badge
  ---
  label: DOCS PLATFORM
  variant: outline
  size: lg
  class: rounded-full px-4 tracking-wide
  ---
  :::

#title
Versioned product docs, [written in Markdown.]{.text-primary}

#description
A proof of concept for product documentation where every module has its own versions, release notes are written once, and technical writers edit in a visual editor.

#links
  :::u-button
  ---
  color: primary
  size: xl
  to: /en/getting-started/introduction
  trailing-icon: i-lucide-arrow-right
  ---
  Get started
  :::

  :::u-button
  ---
  color: primary
  icon: i-lucide-git-branch
  size: xl
  to: /en/admin-console/v1.3.2/overview
  variant: outline
  ---
  See versioned docs
  :::
::

::u-page-section
#title
What this proof of concept shows

#features
  :::u-page-feature
  ---
  icon: i-lucide-git-branch
  ---
  #title
  Per-module, per-patch versions

  #description
  Each module has its own version line. Readers switch versions and stay on the same page.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-scroll-text
  ---
  #title
  Release notes from one source

  #description
  Release notes are YAML files. One source renders the release page and each module's changelog.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-languages
  ---
  #title
  English first, Indonesian next

  #description
  Pages that are not translated yet fall back to English, with a notice for the reader.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-pencil-line
  ---
  #title
  Visual editing with Nuxt Studio

  #description
  Technical writers edit in the browser. Every change is a Git commit that can be reviewed.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-folder-tree
  ---
  #title
  Shared pages

  #description
  Help pages such as Troubleshooting live once per module and show in every version.
  :::

  :::u-page-feature
  ---
  icon: i-simple-icons-nuxt
  ---
  #title
  Built on Nuxt

  #description
  Docus, Nuxt Content and Nuxt UI. Docs pages are prerendered; the writer area runs on Netlify.
  :::
::
