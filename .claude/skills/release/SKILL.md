---
name: release
description: Raise the release pull request from develop into main, titled "[DEV TO MAIN] Prod deployment DD-MM-YYYY", with a description listing every PR included, any dependency, config or env var changes, and placeholder content that is still on the site. Use when the user asks to release, deploy to prod, or raise/open a PR or MR from dev/develop to main.
argument-hint: "[DD-MM-YYYY]"
---

# Release

Opens the release PR `develop` → `main`. Feature work reaches `develop` through the `raise-pr` skill. This skill only
promotes what is already merged into `develop`. It never pushes to `develop` or `main`, never merges a PR, never
force-pushes, and never deploys the site.

`$ARGUMENTS` can contain a date `DD-MM-YYYY` to use in the title instead of today.

## Fixed facts about this repo

- GitHub repo: `stylish-home-interiors/stylish-home-interiors-portfolio`. Pass
  `--repo stylish-home-interiors/stylish-home-interiors-portfolio` to every `gh` command (written as `<repo>` below).
- Base: `main`. Head: `develop`.
- Title: `[DEV TO MAIN] Prod deployment DD-MM-YYYY`, with today's local date (`date +%d-%m-%Y`) unless a date was
  given, e.g. `[DEV TO MAIN] Prod deployment 27-12-2026`.
- Feature PRs merge into `develop` as `Merge pull request #<n> from stylish-home-interiors/<branch>` commits. That is
  how the included PRs are found.
- Static Astro site, pnpm only. `pnpm build` writes the site to `dist/`, which is never committed.
- No hosting is set up in the repo yet, so merging the release PR deploys nothing by itself. If a hosting config or a
  deploy workflow has been added since (`vercel.json`, `netlify.toml`, `wrangler.*`, `.github/workflows/`), say what
  merging will trigger instead, and update this line.
- No CI workflows yet, so the checks in step 4 are the only gate.
- Never read the contents of `.env` or `.env.*` files. `.env.example` is fine.

## Steps

### 1. Preflight

- `gh auth status`. If not logged in, tell the user to run `! gh auth login` and stop.
- `git fetch origin develop main --quiet`
- Existing release PR: `gh pr list --repo <repo> --base main --head develop --state open --json number,url,title`.
  If one is open, don't create another. Report its link and offer to update its title and description with the steps
  below (`gh pr edit <n> --repo <repo> --title ... --body-file ...`).
- `git rev-list --count origin/main..origin/develop`. If it's 0, there's nothing to release: say so and stop.
- `git rev-list --count --no-merges origin/develop..origin/main`. If it's not 0, `main` has commits `develop` lacks
  (likely a hotfix). List them with `git log --no-merges --oneline origin/develop..origin/main`, warn that the PR may
  conflict or that `main` should be merged back into `develop` first, and ask before going on. Merge commits are
  ignored because each earlier release PR leaves one on `main`.

### 2. Collect what's included

1. Find the merged PR numbers:
   `git log --merges --format=%s origin/main..origin/develop | grep -oE '^Merge pull request #[0-9]+' | grep -oE '[0-9]+'`
2. For each number, get its title and link: `gh pr view <n> --repo <repo> --json number,title,url`.
   List them newest first as `- #<n> <title>`.
3. Commits pushed straight to `develop` without a PR are worth flagging. Find them with
   `git log --first-parent --no-merges --oneline origin/main..origin/develop` and list them under "Direct commits" if
   there are any. A squash-merged PR also shows up here, with `(#<n>)` at the end of its subject: list that as an
   included PR instead.
4. PRs still open into `develop` won't be in the release. Get them with
   `gh pr list --repo <repo> --base develop --state open --json number,title`, and mention them in step 5 so the user
   can merge one first if it was meant to ship.

### 3. Check what the release changes

- **Dependencies:** `git diff --stat origin/main origin/develop -- package.json pnpm-lock.yaml`. If they changed, note
  "run `pnpm install`" and name the notable changes from the `package.json` diff (e.g. an Astro or Tailwind upgrade).
  Say so if `engines.node` changed, because the build machine needs that Node version.
- **Site config:** `git diff origin/main origin/develop -- astro.config.mjs`. Summarise any change in one line.
- **Env vars:** compare the names on each side:
  `git grep -ohE '(import\.meta|process)\.env\.[A-Z0-9_]+' origin/main -- src astro.config.mjs | sort -u` vs the same
  for `origin/develop`. No output means none are used. Ignore the built-in `MODE`, `PROD`, `DEV`, `SSR`, `BASE_URL`,
  `SITE` and `NODE_ENV`. List any name that's only on `develop` as new, and any name only on `main` as no longer used.
- **Pages:** `git diff --name-status origin/main origin/develop -- src/pages`. Note pages that were removed or renamed,
  because old links to them will break.
- **Placeholder content:** visitors would see this, so it must be flagged. Look at
  `git grep -nE 'TODO|ComingSoon|Coming soon' origin/develop -- src` and at `CONTACT` and `SOCIAL_LINKS` in
  `git show origin/develop:src/config/site.ts`. List in plain words what is unfinished: empty contact details, social
  links that only go to a site's homepage, stock photos, "Coming soon" pages, buttons that do nothing.

### 4. Run the checks on develop

Run them on exactly what is being released, in a temporary worktree, so the user's branch and uncommitted work stay
untouched. `<dir>` is a new folder in the scratchpad. Keep it off the external SSD: macOS adds `._*` files there, and
they make `pnpm lint` and `pnpm format:check` fail. `--ignore-scripts` stops husky from changing the repo's git hooks.

```bash
git worktree add --detach <dir> origin/develop
pnpm --dir <dir> install --frozen-lockfile --ignore-scripts
run() { pnpm --dir <dir> "$1" > "<dir>.${1/:/-}.log" 2>&1; echo "$1 exit $?"; }
(run build; run check) &
run lint &
run format:check &
wait
git worktree remove --force <dir>
```

`build` and `check` run one after the other because both write to `.astro/`; the others run alongside. Each check
prints its exit code; read `<dir>.<check>.log` for any that isn't 0. `build` downloads the fonts, so it needs internet.
Always remove the worktree, even if a check fails. Don't fix failures here: fixes go to `develop` through `raise-pr`.
Report any failure in step 5 and in the PR description.

### 5. Confirm once

Show everything in a single `AskUserQuestion` with a "Go ahead" option and a "Don't raise it yet" option (the user can
change things through "Other"): title, number of commits, the included PR list, open PRs that are left out, the release
notes from step 3 and the check results. If a check failed, say so first. If there is placeholder content, say so
clearly before the rest.

Do nothing outward-facing before the answer.

### 6. Open the release PR

Write the description to a file in the scratchpad so quotes and backticks survive:

```
Release of `develop` into `main` (<count> commits).

## Included
- #<n> <PR title>
- ...

<"### Direct commits" if step 2 found any; otherwise omit>

## Release notes
- <"Dependencies changed (<notable changes>): run `pnpm install`." or "No dependency changes.">
- <"`astro.config.mjs` changed: <summary>." if it did; otherwise omit>
- <"New env var: X, add it to `.env` and the hosting settings." for each, or "No new env vars.">
- <"Page removed or renamed: <old path>." for each; otherwise omit>
- <what merging triggers, or "Merging does not deploy the site: hosting is not set up yet.">

## Still placeholder content
- <one line each from step 3; omit the section if there is none>

## Checks on develop
- <pass or fail> `pnpm build`
- <pass or fail> `pnpm check`
- <pass or fail> `pnpm lint`
- <pass or fail> `pnpm format:check`

## Checklist
- [ ] `pnpm build && pnpm preview`: every page opens from the header menu, on desktop and at 375px width
- [ ] Placeholder content above is replaced, or is fine to go live

<attribution line the session asks for>
```

Then:

```
gh pr create --repo <repo> --base main --head develop \
  --title "[DEV TO MAIN] Prod deployment <DD-MM-YYYY>" --body-file <tmp file>
```

### 7. Report

In a few lines: the release PR link and title, the commit and PR counts, the release notes, any placeholder content and
any failed check. Don't merge the PR. When merging it, use a merge commit, not squash: squashing makes `main` and
`develop` diverge, and the next release would list the same PRs again.
