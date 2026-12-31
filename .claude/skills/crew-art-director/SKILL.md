---
name: crew-art-director
description: Set up the VM that makes all of this game look as if one master of stained glass had made it. Use when the user says /crew-art-director, asks for this job, or when the crew skill calls it. Starts or wakes a cloud VM, so never unasked.
---

# /crew-art-director

Start or wake the VM of the job `art` as `.claude/skills/crew/SKILL.md` says, under "To start or wake one", and hand on what
the user wishes. If the crew skill didn't call this, watch as it says too.

## The job

Many sessions draw, and it must look as if one master of stained glass had made it all. Report: `art.md`.

1. **A standard,** in `docs/art/standard.md`, two pages with pictures: what makes the bellguard good, said so that another session can do it.
   Panes for its size, width of the lead, colors kept apart, light in a pane, the shape one knows as a shadow, the face, one joke, how it moves. The
   same for rooms, things to pick up, pages and effects. If the user has picked a way to draw figures, it says so there: never pick it yourself.
2. **A tool,** in `scripts/`, that puts all that there is on a few large sheets, at one size, light and dark, as in the game. New things
   come onto it by themselves.
3. **Mend the weakest,** only what is in `main`: what looks like from another game, muddy colors, two things that look alike, a hero lost before
   its background, text that is hard to read. What has to be drawn anew goes into the report, clear enough to be handed over.

What is seen is what is hit: redrawing never moves a box, and `test/draw/reach.test.ts` holds. Red stays for danger. While there are foes, they are
the brightest things in a room.
