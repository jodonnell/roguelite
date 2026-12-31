# The beekeeper, played to the bottom

![Whom the bees lift can hang there now](../shots/deep-beekeeper/chandelier.jpg)

All of it moves in [finds.mp4](../shots/deep-beekeeper/finds.mp4). More pictures: [swatted](../shots/deep-beekeeper/swatted.jpg), [honey](../shots/deep-beekeeper/honey.jpg), [storm](../shots/deep-beekeeper/storm.jpg).
**To play her:** hatch the first egg of the hen (450 gold). Any seed and any room with foes will do.

## Three weak things, and what I did

1. **Far away was nearly as good as near.** A foe without honey swats a bee after its second sting. It lies there until she
   fetches it. A dab of honey lasts for one bee's visit (110 steps, was 240), so who stays near loses nothing.
2. **Nobody saw when the bees guard her.** Each bee at home shuts two sides of a comb around her. Shut means: safe once.
3. **A throw was a guess.** Drops of honey show its way, and two corners on the floor how wide it hits.

## Isn't long range just better than going near?

It was too good. A simple bot stayed 5 cells away and dodged nothing, with 2.5 times her health and stings. It won, before → after:
organ pair 12 → 0 of 16, tollcrab 16 → 9, Eiderdowager 3 → 0, weigh house 0 → 0, packs of foes 15 → 9 of 18.
Record hall: 0 of 12 before, and not measured with the final rules. Near, a bot beats packs as before: 18 of 18, in 10.7 seconds.
A bot that dodges well still wins from afar, but slower: 35 seconds for the tollcrab, and 21 near.

`npm run balance`, 14 castles each: no castle won, before or after. Rooms cleared with 0, 600 and 1800 gold: 5.4, 9.9, 6.9 before,
and 5.0, 9.2, 7.4 after. She gets to the boss in 71, 100, 79% before, and 86, 86, 79% after. So few runs show no clear change.

## Three finds that only she is offered, and a gesture

- **Barely Used Chandelier:** whom she lets go of stays hanging, and stops shots. The next press drops it on whoever is below.
- **Somebody's Spilled Breakfast:** a throw leaves a pool of honey. Foes stick in it, and the bees sting harder there.
- **Storm in a Teacup:** bees called home storm around her, then lie dizzy on the floor. Pick them up.
- Two of three hands of cards have one of these, while some are left. When she stands still in peace, the bees sit on her hat.

## What is weak, and for whoever joins the branches

- At the weigh house the good bot does better from afar (2 of 2) than near (1 of 2), as before. I left the boss alone.
- With all five bees swatted she can do little but fetch them. Swatted bees fall through furniture, but not through shelves.
- I played with scripted keys in the book stairs and a test hall, not a whole castle, and heard none of the sounds.
- Lint, types and all unit tests pass on my VM with main joined. GitHub's checks weren't awaited, and `test:e2e` wasn't run.
- `hero` in `Find` and `own.ts` work for all heroes. If another job made the same, keep one. AGENTS.md could say:
  "A find for one hero has `hero`, and only that hero is offered it."
