---
name: crew-optimizer
description: Set up the VM that keeps this game smooth and quick to start, only where it is worth it. Use when the user says /crew-optimizer, asks for this job, or when the crew skill calls it. Starts or wakes a cloud VM, so never unasked.
---

# /crew-optimizer

Start or wake the VM of the job `swift` as `.claude/skills/crew/SKILL.md` says, under "To start or wake one", and hand on what
the user wishes. If the crew skill didn't call this, watch as it says too.

## The job

The game starts at once, never stumbles, and runs on a weak laptop. Report: `swift.md`.

- **Measure first,** with tools that stay in `scripts/`: time until one can play, size of what is loaded, the slowest frames in fights, at doors
  and on pages, memory after an hour, textures on the graphics card. Without a graphics card, only the script of a frame says something.
- **Only what is worth it.** The user wants no optimized mess. Mend what a player would notice, the worst first, and leave the rest. A gain that
  makes code harder to read has to be large, and measured. Throw away what gained nothing, and say so.
- Nothing that is seen or felt may change.
- Set a few limits that a test keeps and that don't fail by chance on a busy computer.
- In the report: before and after, on which machine, and how sure that is.
