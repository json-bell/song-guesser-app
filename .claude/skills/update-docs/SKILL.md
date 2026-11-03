---
name: update-docs
description: Check the current branch's changes against this repo's docs (CLAUDE.md, docs/, .claude/rules/) and the backend's API contract, and update anything that drifted. Use before finishing a branch, or when asked to sync/update docs.
---

# Update docs

1. See what changed: `git diff main...HEAD --stat` plus uncommitted `git diff` / `git status`.
2. For each changed area, check the matching doc and fix only what is now wrong or missing:

   | Changed                                     | Check                                                                              |
   | ------------------------------------------- | ---------------------------------------------------------------------------------- |
   | API calls or response types                 | `../song-guesser-api/docs/api-contract.md` (and its "Known drift" section, if any) |
   | `package.json` scripts, tooling config      | `CLAUDE.md` Commands/Gotchas, `README.md`                                          |
   | Component structure, state model, rendering | `.claude/rules/components.md`                                                      |
   | A listed gotcha got fixed                   | remove it from `CLAUDE.md`                                                         |

3. The API contract lives in the **other repo**: if it needs editing, make the edit there and
   tell the user it needs its own commit in `song-guesser-api`.
4. Keep edits minimal and concise. Never edit `docs/archive/` (gitignored) or `docs/notes/`.
5. Summarise what you updated, and anything you were unsure about, for the user.
