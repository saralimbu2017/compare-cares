---
name: pre-push-check
description: Run all Compare Cares tests, linting, formatting and build checks. Use before pushing a branch or opening a pull request, or when I ask to check my work.
---

# Pre-push check

## 1. Look at the changes

1. Run `git status` and `git branch --show-current`. If the branch is `master`, stop and tell me.
2. Run `git diff --stat master...HEAD` and `git diff --stat HEAD`.
3. List any files that don't seem to belong to this task. Don't delete or undo them.

## 2. Run every check, even if an earlier one fails

Frontend:

1. `npm run format`, then list the files it changed
2. `npm run format:check`
3. `npm run lint`
4. `npm run typecheck`
5. `npm test`
6. `npm run build`

Backend:

1. `bundle exec rspec`
2. `bundle exec rubocop`
3. `bundle exec bundler-audit check --update`
4. If `docs/openapi.yaml` changed: `npx --yes @redocly/cli lint docs/openapi.yaml`

## 3. If a check fails

- Explain the cause in plain words, suggest a fix, and wait for my OK.
- If a check can't run, mark it "Not run" and say why. Never report it as passed.

## 4. Report

1. A table with one row per check: Passed, Failed or Not run.
2. "Ready to push" only if every check passed and there is nothing left to commit. Otherwise, "Not ready" and what is left.