---
name: crew-ci
description: Set up the VM that keeps the checks of this game fast and trustworthy. Use when the user says /crew-ci, asks for this job, or when the crew skill calls it. Starts or wakes a cloud VM, so never unasked.
---

# /crew-ci

Start or wake the VM of the job `ci` as `.claude/skills/crew/SKILL.md` says, under "To start or wake one", and hand on what
the user wishes. If the crew skill didn't call this, watch as it says too.

## The job

Forty branches may push at the same time. Each wants to know quickly that it broke nothing, and it has to be true. Report: `ci.md`.

1. **Measure first:** the last runs at GitHub on `main`, step by step, with waiting for a machine apart from running, and
   `npm run test:slowest`. Say which merge made it slower.
2. **Faster:** aim at under 90 seconds for a run, and some ten seconds for `npm run test:changed`. Never by dropping, skipping or loosening
   a check that finds something. Long soaks may run seldom, if a short one stays in each run.
3. **By chance:** find tests that fail without a fault, by running them many times under load. Mend the cause, not the limit.
4. **Not broken:** what could break today while all is green? Add few, quick and robust checks. Break the game on purpose to see each
   fail, and put it back.
5. Keep actions pinned by hash, and permissions as narrow as they are.

Push each gain once it is measured, as the others profit at once.
