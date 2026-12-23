---
name: raise-pr
description: Push the current work the way this repo expects — move it off develop/main onto a feature or bugfix branch, find or create its ClickUp ticket, run the checks, push, open a pull request into develop, then move the ticket forward and comment the PR link on it. Use whenever the user asks to push, ship, raise an MR/PR, or "send this for review", and before any push while on develop or main.
argument-hint: '[short description of the change]'
---

# Raise PR

Takes local work to an open pull request, following this repo's flow:
`feature/*` or `bugfix/*` → PR into `develop` → (release) PR from `develop` into `main`.

Nothing is pushed to `develop` or `main` directly. Ask the user once, before anything goes outside this
machine: step 5 collects every decision in a single prompt.

`$ARGUMENTS`, if given, describes the change. Use it for the branch name, the ticket search and the ticket/PR title.

## Fixed facts about this repo

- Project: **Stylish Home Interiors** portfolio website. A single static **Astro** site (`src/`, `public/`,
  `astro.config.mjs`). Use pnpm only. Node `>=22.23.4` (see `package.json` `engines`).
- GitHub repo: read it from the remote, `gh repo view --json nameWithOwner -q .nameWithOwner`, once in
  preflight, and pass `--repo <owner/name>` to every `gh` command after that so it never guesses the wrong repo.
- PR base branch: `develop`. Release PRs go from `develop` into `main`.
- Branch names: `feature/<kebab-case>` for new behaviour, `bugfix/<kebab-case>` for fixes. Keep them short:
  2–4 words, no ticket ID, e.g. `feature/hero-section`, `feature/project-gallery`, `bugfix/mobile-nav`.
  Match the existing branches (`git branch -a`).
- Commit messages: short lowercase summary in the past tense, e.g. `added hero section`,
  `fixed gallery layout on mobile`. Match `git log --oneline -10` (ignore merge commits).
- Git hooks: if the repo has any (husky, lint-staged), they run on commit. Never pass `--no-verify`. If a hook
  fails, fix the cause and commit again (a new commit, not `--amend`).
- ClickUp: workspace `9014669434`, space **Stylish Home Interiors**, list **Portfolio-website-UI**
  `1000340000008619` (https://app.clickup.com/9014669434/v/l/li/1000340000008619). Tickets go there unless the
  user says otherwise.
- ClickUp statuses on that list, in order (use these exact lowercase names in API calls):
  `to do` → `in progress` → `complete`. There is no review status. If an `in review` status is added later
  (check with `clickup_get_list`), use it in step 9 in place of `in progress`.
- Every ticket title starts with `UI - `. The PR title is the ClickUp ticket title, word for word.

## Steps

### 1. Preflight

Run these and stop with clear instructions if any fails:

- `git rev-parse --show-toplevel`. If this isn't a git repo yet, or `git remote get-url origin` has no remote,
  stop. Tell the user to run `git init`, create the GitHub repo, add it as `origin`, and push `main` and
  `develop` first. Don't do that yourself without being asked.
- `gh --version` and `gh auth status`. If `gh` is missing, tell the user to run `brew install gh`. If it isn't
  logged in, tell them to run `! gh auth login`. Then stop. Those are interactive and belong to the user.
- `gh repo view --json nameWithOwner -q .nameWithOwner` to get the repo for `--repo`.
- `git fetch origin develop --quiet`. If `origin/develop` doesn't exist, stop and ask whether to create it from
  `main` or target `main` this time.
- `git status --porcelain=v1 -b`, `git branch --show-current`, and
  `git log --oneline origin/develop..HEAD` (commits not on develop yet).

If there is nothing to ship (clean tree and no commits ahead of `origin/develop`), say so and stop.

Then run the checks from the root. Read `package.json` `scripts` first and only run what exists:

- `pnpm build` (`astro build`). This is always there and is the main check: it catches broken imports,
  bad frontmatter, content-collection schema errors and template errors. It has to pass.
- `pnpm astro check` if `@astrojs/check` is installed (type checks `.astro` and `.ts` files). Fix errors in files
  this change touches. If errors already exist on `origin/develop` in files you didn't touch, mention them in the
  report and don't block on them.
- `pnpm lint` and `pnpm test` if those scripts exist.

If a check fails and the fix isn't obvious, stop and report the output. Don't ship red checks. Don't commit the
`dist/` build output.

### 2. Work out the situation

| Current branch | What happens |
|---|---|
| `develop` | New branch needed. The work may be uncommitted, committed locally, or both. |
| `main` | New branch needed. Warn that work should start from `develop`. If the local commits don't apply cleanly onto `origin/develop`, stop and ask. |
| Anything else | Use the current branch. Skip branch creation. If a PR for it already exists (`gh pr view <branch> --repo <repo> --json url,state,title`), this becomes a normal push, and step 8 only reports the existing PR. |

Read the changes (`git diff origin/develop...HEAD --stat`, `git diff --stat`, and the diff itself if the stat
isn't enough) so you understand what is being shipped. The branch name, ticket and PR are all based on it.

Note if `package.json` / `pnpm-lock.yaml` changed (new dependencies or Astro integrations), if
`astro.config.mjs` changed, or if new env vars are read (`import.meta.env.*`). The PR must call these out,
because reviewers need to `pnpm install` or add the variable to `.env` and the hosting settings.

### 3. Find the ticket

Load ClickUp tools with ToolSearch if they are deferred.

Look in this order and stop at the first hit:

1. A ClickUp task ID or URL in `$ARGUMENTS`, the branch name, or the commit messages
   (`CU-<id>`, `app.clickup.com/t/<id>`). Fetch it with `clickup_get_task` to get its name and status.
2. `clickup_search` with 2–4 keywords from the change (for example "hero section" or "project gallery").
   Filter to `asset_types: ["task"]` and location list `1000340000008619`, and exclude `complete`. Keep the best
   3 matches, judged by title.

If nothing credible turns up, plan a new ticket. Drafting it follows the user's `/ticket` command:
- **Title:** `UI - ` followed by a short, clear imperative summary, e.g. `UI - Add project gallery section`.
- **List:** `1000340000008619`.
- **Assignee:** the user (resolve "me" with `clickup_resolve_assignees`).
- **Priority:** `normal`.
- **Description:** a short markdown summary of the change, written from the diff.

If an existing ticket's title doesn't start with `UI - `, plan to rename it to `UI - <current title>` and show
that in step 5.

### 4. Draft the rest

- **Branch name** (only if a new branch is needed): `feature/…` or `bugfix/…`, based on what the diff does.
- **Commit message** (only if there are uncommitted changes): match the repo style above, and end with the
  attribution lines the session asks for.
- **PR title:** exactly the ClickUp ticket title (e.g. `UI - Add project gallery section`).

### 5. Confirm once

Show the whole plan in a single `AskUserQuestion`: branch, ticket (existing match or the new draft), commit
message, PR title, base, and that the ticket will be moved to `in progress` (or `in review` if the list has it)
with the PR link commented on it. When search found candidates, the options are the candidates plus
"Create a new ticket". Otherwise it is one "Go ahead" option; the user can edit through "Other". Do nothing
outward-facing before this answer.

### 6. Branch and commit

On `develop` or `main`:
1. `git switch -c <branch>`. This carries uncommitted changes and local commits along.
2. If the old branch had local commits that aren't on `origin`, reset it so it doesn't stay diverged:
   `git branch -f <old-branch> origin/<old-branch>`. This moves only the branch pointer, and the work is safe on the
   new branch. Mention it in the report.

Then, if the tree is dirty, stage the changes by path (`git add <paths>`, never `-A`), leaving out anything that
looks like a secret or a local artefact: `.env` / `.env.*` (but `.env.example` is fine), `credentials.json`,
`*.pem`, `*.key`, logs, `dist/`, `.astro/`, `node_modules/`, `.DS_Store`. Then commit. Any git hook runs here.

### 7. Create the ticket (if new), then push

- New ticket: `clickup_create_task` with the confirmed draft. Keep the task ID, name and `task_url`.
- Existing ticket that needs the `UI - ` prefix: rename it with `clickup_update_task`.
- `git push -u origin <branch>`. If the push is rejected, stop and report. Never force-push.

### 8. Open the PR

Skip this if step 2 found an existing PR.

```
gh pr create --repo <repo> --base develop --head <branch> \
  --title "<ClickUp ticket title>" --body-file <tmp file>
```

Body:

```
**ClickUp:** [<ClickUp ticket title>](<task_url>) (CU-<task id>)

## Summary
<2–4 bullets: what changed and why>

## Testing
- [x] pnpm build
- [x] <pnpm astro check / pnpm lint / pnpm test — only the ones that were run>
- [ ] <manual checks a reviewer should do, e.g. "pnpm dev → open / → hero image loads, CTA scrolls to contact form; check at 375px width">

<"New dependencies — run pnpm install", "astro.config.mjs changed" and/or "New env var: X" if step 2 flagged them; otherwise omit>

<attribution line the session asks for>
```

Write the body to a file in the scratchpad rather than inlining it, so quotes and backticks survive.

### 9. Move the ticket forward, link the PR, and report

Do these without asking again, because step 5 already covered them:

1. Move the ticket with `clickup_update_task`: to `in review` if the list has that status, otherwise to
   `in progress`. This applies to new tickets and to existing ones in `to do`. If the ticket is already in that
   status, leave it. If it's `complete`, don't change it. Mention it in the report.
2. Add a comment on the ticket with `clickup_create_task_comment`:
   `PR raised: <PR title> — <PR url>` (also when step 2 found an existing PR that isn't linked yet).
3. Report in a few lines: branch, ticket link and its status, PR link, and anything that was done to `develop`
   or `main` locally (step 6.2).
