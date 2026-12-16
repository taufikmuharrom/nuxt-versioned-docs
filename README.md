# Nuxt Versioned Docs

Proof of concept for product documentation with **per-module, per-patch versions** and a **writer area with login**, built with [Docus](https://docus.dev), [Nuxt Content](https://content.nuxt.com), [Nuxt Studio](https://nuxt.studio) and [Better Auth](https://www.better-auth.com). Made to deploy on [Netlify](https://www.netlify.com).

## What it shows

| Feature | How |
| --- | --- |
| Per-module versions | Each module folder has one folder per patch version (`v1.3.1`, `v1.3.2`, …) |
| Version switcher | Stays on the same page when it exists in the other version, otherwise opens that version's first page |
| Older-version notice | Shown when the reader is not on the latest version |
| Shared pages | Non-version folders in a module (e.g. `help`) show in every version without copying |
| Release notes from one source | YAML files in `content/releases/` render the release page and each module's changelog |
| Bilingual | English (default) and Indonesian. Untranslated pages fall back to English with a notice |
| Writer area | `/admin`: email + password login (Better Auth), no public sign-up |
| Visual editing | **Open editor** in `/admin` starts Nuxt Studio. Changes are committed to GitHub |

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
cp .env.example .env    # fill in the values, see below
pnpm dev                # http://localhost:3000
```

Locally, leave `DATABASE_URL` empty: login data goes to a SQLite file in `.data/`. On start, the server creates the auth tables and the first writer from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Open http://localhost:3000/admin and sign in with that account.

## Environment variables

| Variable | Needed for | Notes |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Login | At least 32 random characters (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Login | Site URL. On Netlify, `URL` is used when this is empty |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | First writer | Created on server start if the email does not exist yet |
| `DATABASE_URL` | Production | Postgres for login data and server-side content. Netlify DB sets `NETLIFY_DATABASE_URL`, which also works |
| `NUXT_STUDIO_AUTH_SESSION_SECRET` | Editor | At least 32 random characters |
| `NUXT_STUDIO_GIT_GITHUB_TOKEN` | Editor | GitHub token with **Contents: read and write** on this repository. Without it, **Open editor** shows "Editor not configured" |

## Deploying to Netlify

1. In Netlify, **Add new site → Import an existing project** and pick this repository. `netlify.toml` sets the build command (`pnpm build`) and the publish folder (`dist`).
2. Add a database: **Extensions → Netlify DB** (Postgres), or set `DATABASE_URL` to any Postgres.
3. Add the environment variables above under **Site configuration → Environment variables**.
4. Deploy.

Docs pages are prerendered and served as static files. `/admin`, `/api/*` and the editor run as Netlify Functions.

Serverless functions have no lasting disk, so production must use Postgres, not the SQLite file.

## How the login and editor work

```text
/admin ──sign in──▶ Better Auth (/api/auth/*) ──session──▶ POST /api/admin/editor
                                                            └─ setStudioUserSession() ─▶ Nuxt Studio
```

- Better Auth handles email and password login. Sign-up is turned off; only accounts created by an admin can sign in.
- Nuxt Studio uses its **custom auth** mode: `/api/admin/editor` starts a Studio session only for a signed-in writer.
- Studio saves changes as commits with `NUXT_STUDIO_GIT_GITHUB_TOKEN`.

Files:

| File | Purpose |
| --- | --- |
| `server/utils/auth.ts` | Better Auth setup (Postgres or SQLite) |
| `server/plugins/auth-setup.ts` | Creates the tables and the first writer on start |
| `server/api/auth/[...all].ts` | Better Auth endpoints |
| `server/api/admin/editor.post.ts` | Starts the Studio session for a signed-in writer |
| `server/api/admin/editor-logout.post.ts` | Ends the Studio session |
| `app/pages/admin.vue` | Login form and writer dashboard |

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

## Theme

`app/app.css` sets the colors and font, and `app/app.config.ts` selects them:

- Primary: deep blue `#2D5894` (`brand` scale, 50–950)
- Background: `#F9FBFE`, text: `#585C6A` (muted) and `#15171C` (headings)
- Font: Plus Jakarta Sans (self-hosted from `@fontsource-variable/plus-jakarta-sans`)

## How the versioning works

- `app/composables/useDocVersions.ts` finds version folders (named `v<major>.<minor>.<patch>`) in the current module, sorts them, and maps the current page to another version.
- `app/components/docs/DocsAsideLeftBody.vue` (overrides Docus) shows only the active version's pages plus the shared folders.
- `app/components/docs/DocsAsideLeftTop.vue` (overrides Docus) adds the version switcher.
- `app/middleware/locale-fallback.global.ts` redirects untranslated pages to English.
- `app/app.vue` is a copy of the Docus `app.vue` (Docus 5.15) with one change: `/admin` is not redirected to a language prefix. Check it when you upgrade Docus.

## Known limitations

- Search and previous/next links cover every version, not just the one being read.
- Release notes text is in English only.
- The version switcher is in the desktop sidebar only. The mobile menu still lists every version of a module.
- Every signed-in writer can edit everything. There are no roles yet.
- Writers are created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` only. There is no screen to invite more writers yet.
