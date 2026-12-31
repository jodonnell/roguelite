---
name: crew
description: Start, wake and look after the standing cloud VMs of this game (ci, tester, playtester, refactorer, optimizer, balancer, art director, boss designer), each of which has a skill of its own. Use when the user says /crew, asks to set up or wake "the crew" or several of these jobs, or asks whether they are keeping up with main. Costs a VM for each job, so never start one unasked.
---

# /crew

Eight jobs that are never finished, each done by a cloud VM of its own. This skill calls theirs.

| Skill                | Job, branch and VM | Wake it when main has new code of |
| -------------------- | ------------------ | --------------------------------- |
| `crew-ci`            | `ci`               | 1 commit                          |
| `crew-tester`        | `tester`           | 1 commit                          |
| `crew-playtester`    | `critic`           | 30 commits                        |
| `crew-refactorer`    | `tidy`             | 30 commits                        |
| `crew-optimizer`     | `swift`            | 30 commits                        |
| `crew-balancer`      | `balance`          | 30 commits                        |
| `crew-art-director`  | `art`              | 30 commits                        |
| `crew-boss-designer` | `boss-design`      | 30 commits, or a new boss         |

## What was asked

- `/crew` alone, or `/crew status`: run `scripts/crew.sh status`, say in a few lines who works, who sleeps and who is behind, and
  offer to wake or start the ones that are worth it. Start nothing yet.
- `/crew all`, or names such as `/crew ci playtester`: call the skill of each with the Skill tool, one after the other, then watch.
- Words after the names ("look at the new bosses") go along to those jobs as the wish of the user.

## To start or wake one

Each skill of the crew does this, with its own job:

1. `scripts/crew.sh status <job>`, and `ListAgents` for `vm-<worktree>-<job>`.
2. **There is a VM:** wake it with `SendMessage`. Say which commits have come into `main` since its last round, what the user wishes,
   and what stands out, such as slow or failed runs. Then `scripts/crew.sh woke <job>`. If it is at work, send only what is new.
3. **There is none:** `scripts/crew.sh start <job> "<wish of the user>"`. Look at its screen after a minute, and tell the user the link.
4. See after some minutes with `ListAgents` that it runs. One that says "pending" wakes from a message.

The VM reads `brief.md` here and the skill of its job in the repository, so both have to be in `main` first. To change what a job does,
change its skill. Don't write long tasks by hand.

## Nothing may wait for the user

`scripts/cloud-guard.mjs` refuses at once, on every VM, what would otherwise wait for an approval: the VM is told, and goes on in
another way. The hooks for it are in `.claude/settings.json`. A session has them from its start on, so one that began before they
were in `main` can still stand still.

If `ListAgents` says "waiting on a human" of a VM of this game, read with `mcp__claude-code-remote__list_events` what it wanted.
Start another from what it has pushed, add a test to `test/scripts/cloudGuard.test.ts`, and have the guard refuse that too. Never
have the guard allow anything.

## Watching

A VM sleeps once it is done, and nothing in the cloud wakes it when `main` moves. This session has to. Keep
`scripts/crew.sh watch` running in the background for as long as any job of the crew is wanted. It ends with a line for each thing to do:

- `failed ...`: a run on `main` failed. Wake `ci` with it, and look at it yourself.
- `done <job>`: look at its branch, merge it as `AGENTS.md` says, and hand on what it found.
- `behind <job> ...`: wake it as above.

Do that, and start the watch again. Say so if you stop watching, as nobody else does it.
