---
name: pr-description
description: Writes pull request descriptions. Use when creating a PR, writing a PR, or when the user asks to summarize changes for a pull request.
---

# PR description

1. Find the base branch, usually `master` or `main`.
2. Run `git log <base>..HEAD --oneline` and `git diff <base>...HEAD`.
3. Fill in the template using only what is in the diff and the check results.
4. Show me the description.

## What
One sentence explaining what this PR does.

## Why
Brief context on why this change is needed.

## Changes
- Specific changes, with related ones grouped together
- Any files deleted or renamed

## How tested
Checks that were run and their results, or "Not tested".

## Risks
What could go wrong, or "None known".

## AI notes
What AI helped with, and what I checked myself.
