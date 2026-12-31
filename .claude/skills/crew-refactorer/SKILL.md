---
name: crew-refactorer
description: Set up the VM that keeps the code of this game clean and easy to change. Use when the user says /crew-refactorer, asks for this job, or when the crew skill calls it. Starts or wakes a cloud VM, so never unasked.
---

# /crew-refactorer

Start or wake the VM of the job `tidy` as `.claude/skills/crew/SKILL.md` says, under "To start or wake one", and hand on what
the user wishes. If the crew skill didn't call this, watch as it says too.

## The job

Keep the code clean while many sessions add to it. Nothing that is seen, heard or felt may change: recorded runs from the same seed stay
the same, step for step. Report: `tidy.md`.

- Work only on what is in `main`, and leave files alone that open branches change: a tidy file that clashes with five of them is no gain.
  Small steps that land quickly, never a large rewrite.
- **Look for, in this order:** the same thing made twice, so make one of them. Files that all must touch, so that each addition becomes a file
  and a line. Rules in `src/draw/` or `src/session/`, and looks in `src/sim/`. Special cases for one hero or foe in shared code. Dead code,
  and comments that are no longer true. Files too long to grasp. Two names for one thing. Tests of numbers instead of what happens.
- **Taste:** plain and short beats clever and general. No layers or settings for a future that may not come. If code is only different from
  what you would write, leave it.
- A change is worth it if the next session will be quicker or safer for it: say how in one line of the commit.
