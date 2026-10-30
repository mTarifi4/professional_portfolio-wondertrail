# Change template: for fixes and changes after the build prompts

Copy the block below into Claude Code, fill in the brackets, and send.

```
Read CLAUDE.md and docs/PROGRESS.md, then the DESIGN.md sections relevant to this change.

Change type: [fix | feat | chore | content]
Modules affected: [e.g. M8, M9 — or "not sure, tell me"]
What is wrong / what I want: [one or two sentences, with steps to reproduce for a bug]
Expected result: [what I should see when it is done]
Constraints: [anything to keep as is, or "none"]

Follow the CLAUDE.md workflow: plan with small sub-tasks, wait for my approval, build one sub-task at a time
with tests, run all checks, update PROGRESS.md (and DESIGN.md if a decision or contract changes), open a PR,
and report how I can verify it by hand.
```

## Examples
- **fix**, M8: "On iPad the text in p3-top-1 is cut off at the bottom. Expected: it shrinks to fit like the others."
- **content**, M15: "Change bubble p2-bottom-1 in moon-garden to: 'Look, {{name}}, the seeds are glowing!'"
- **feat**, M7: "Add a short one-line description under each cover on the bookshelf, from a new `blurb` field in the story JSON."
  (This changes the M1 contract, so Claude should update DESIGN.md and the schema tests too.)
