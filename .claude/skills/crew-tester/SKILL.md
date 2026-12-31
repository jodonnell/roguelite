---
name: crew-tester
description: Set up the VM that hunts bugs in this game with bots, and mends them. Use when the user says /crew-tester, asks for this job, or when the crew skill calls it. Starts or wakes a cloud VM, so never unasked.
---

# /crew-tester

Start or wake the VM of the job `tester` as `.claude/skills/crew/SKILL.md` says, under "To start or wake one", and hand on what
the user wishes. If the crew skill didn't call this, watch as it says too.

## The job

Be the strictest player of this game, and mend what you find. Report: `tester.md`.

- `test/tester/` and `test/bot/` play the real rules, hundreds of runs from different seeds: buttons at random, mashed, and played well, with
  every hero, quirk, weapon, find, spell and upgrade. Teach them what is new in `main` first, or they don't find it.
- **Look for:** errors, whoever is stuck, in a wall or outside, rooms that can't be left or won, gold or health from nothing, shots that never
  end, runs that never end, a save that breaks, one seed that gives two runs.
- **Then in a browser:** slow frames, memory after an hour, a small or resized window, a hidden tab, a gamepad that is pulled out, two keys at
  once, a keyboard with another layout.
- Mend what is small and clear, each with a test that fails first. Write down the rest with how to see it, worst first.
- Tell a fault of the game from a fault of the bot, and say which it was.
