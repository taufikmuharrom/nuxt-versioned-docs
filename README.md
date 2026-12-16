# Nuxt Versioned Docs

[![Deploy to GitHub Pages](https://github.com/taufikmuharrom/nuxt-versioned-docs/actions/workflows/deploy.yml/badge.svg)](https://github.com/taufikmuharrom/nuxt-versioned-docs/actions/workflows/deploy.yml)

Proof of concept for product documentation with **per-module, per-patch versions**, built with [Docus](https://docus.dev), [Nuxt Content](https://content.nuxt.com) and [Nuxt Studio](https://nuxt.studio).

**Live site:** https://taufikmuharrom.github.io/nuxt-versioned-docs/

## What it shows

| Feature | How |
| --- | --- |
| Per-module versions | Each module folder has one folder per patch version (`v1.3.1`, `v1.3.2`, …) |
| Version switcher | Stays on the same page when it exists in the other version, otherwise opens that version's first page |
| Older-version notice | Shown when the reader is not on the latest version |
| Shared pages | Non-version folders in a module (e.g. `help`) show in every version without copying |
| Release notes from one source | YAML files in `content/releases/` render the release page and each module's changelog |
| Bilingual | English (default) and Indonesian. Untranslated pages fall back to English with a notice |
| Visual editing | Nuxt Studio, enabled on an SSR deployment with `STUDIO=true` |
| Static hosting | `nuxt generate`, deployed to GitHub Pages by GitHub Actions |

## Content structure

```text
content/
├── en/                          # English (default)
│   ├── index.md                 # landing page
│   ├── 1.getting-started/       # not versioned
│   ├── 2.admin-console/         # a module
│   │   ├── v1.3.1/              # one folder per patch version
│   │   ├── v1.3.2/
│   │   └── 9.help/              # shared by every version
│   ├── 3.data-pipeline/
│   │   ├── v2.3.2/
│   │   ├── v3.0.0/
│   │   └── 9.help/
│   └── 4.release-notes/
├── id/                          # Indonesian (partial)
└── releases/                    # release notes data, one YAML file per release
```

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Common tasks

### Add a patch version

```bash
pnpm docs:version admin-console v1.3.3
# optional: copy from a specific version
pnpm docs:version admin-console v1.3.3 --from v1.3.1
```

The script copies the module's latest version folder (in every language) to the new version. Edit only the pages that changed.

### Add release notes

Create `content/releases/<date>.yml`:

```yaml
date: '2026-12-11'
summary: Short summary of the release.
modules:
  - module: admin-console      # module folder name, without the order prefix
    name: Admin Console
    version: 1.3.2
    breaking: []
    features:
      - Filter users by status
    fixes:
      - Role changes sync with the identity provider
```

Render them in any page:

```md
::release-notes
::

::release-notes{module="admin-console"}
::
```

### Translate a page

Copy the English file to the same path under `content/id/` and translate it.

## Editing with Nuxt Studio

Studio needs server routes for sign-in and publishing, so it does not run on GitHub Pages. To use it, deploy the site with SSR (`pnpm build`) and these environment variables:

```bash
STUDIO=true
NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID=...
NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET=...
```

Then open `/_studio`. Edits are committed to this repository. See the [Studio setup guide](https://nuxt.studio/setup).

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which generates the static site and deploys it to GitHub Pages.

## How the versioning works

- `app/composables/useDocVersions.ts` finds version folders (named `v<major>.<minor>.<patch>`) in the current module, sorts them, and maps the current page to another version.
- `app/components/docs/DocsAsideLeftBody.vue` (overrides Docus) shows only the active version's pages plus the shared folders.
- `app/components/docs/DocsAsideLeftTop.vue` (overrides Docus) adds the version switcher.
- `app/middleware/locale-fallback.global.ts` redirects untranslated pages to English.

## Known limitations

- Search and previous/next links cover every version, not just the one being read.
- Release notes text is in English only.
- The version switcher is in the desktop sidebar only. The mobile menu still lists every version of a module.
