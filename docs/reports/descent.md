# The way goes on

Branch `claude/descent`. A run no longer ends with the first boss. Behind each lord a way opens, and the run ends when the
heir falls, or with the last lord.

![The way deeper opens where a lord has fallen](../shots/descent/way.jpg)
![The house cut open, on the way into the fourth part](../shots/descent/passage.jpg)
![The gate, with a door for each part that is open](../shots/descent/gate.jpg)

The way from a fallen lord into the next part, as a clip: `docs/shots/descent/deeper.mp4`.

## What you will notice

- **Five parts, one after the other,** each with a name, colors, rooms, foes and a lord of its own:

  | Part | Name                | Looks like                      | Its lord           |
  | ---- | ------------------- | ------------------------------- | ------------------ |
  | 1    | Below Stairs        | supper light, honey             | the Tollcrab       |
  | 2    | The Quiet Floor     | moonlight, and what grows in it | Huffkin and Treble |
  | 3    | Under the Roof      | washing lines, wind             | the Eiderdowager   |
  | 4    | Over the Roofs      | slate and stars                 | the Hundredwight   |
  | 5    | Where It Is Written | ivory paper, ink, one lamp      | the Stenotaph      |

- **When a lord falls,** the hoard comes down, and a golden arch rises out of the floor at the far side of the hall. The light
  of the next part shines through it. You walk in. A page shows the house cut open, with the heir a floor higher, while the
  next rooms are painted.
- **Everything comes along:** health, weapon, both spells, finds, gear, gold, candles, knack, folk who go with you, deeds.
- **The gate has a door for each part that is open.** The last lord ends the run with all that a win has: story, candles, deeds.
- **The family remembers:** the page after a run says "Fell on the Quiet Floor, the second part", and the next heirs talk
  about how far the last one got.

## What I chose

- **Length.** A part has three to five halls, and one or two treasures. The bots need about 19 minutes for all five parts. They never stop to look or to read, so a
  person should need 20 to 30.
- **Healing.** Half of what is missing comes back on the way into the next part. A narrow win isn't the end, and a clean one is still
  worth something.
- **Harder each time.** A part begins gentler than the last one ended, but harder than that one began. Foes get bolder, hit harder and stand
  more, and the lords do too. It is all in `src/sim/mettle.ts` and `src/sim/climb.ts`. No hit takes more than the balancer's share of an
  unhurt hero.
- **What opens when.** Only the first part opens its rooms and foes heir by heir. The others have all of theirs at once: getting there is
  what opens them. The lord no longer goes by how many heirs there were.
- **Every part holds other things.** Of siege, champions, traps, weapons, gear, lecterns, folk and seller, each part has three, and none that
  the parts before it had, as long as others are left. No hall comes twice in a run. The next heir gets others again. A weapon that an heir lost
  lies in the first part that has weapons.
- **Setting out deeper.** The door says it: "Its foes are bold and carry more gold, but all that could be found on the way there is missed."
  Candles don't burn there, and a win from there opens no new match, or the short way would be the only one.
- **The lodger** fits, and stays. It lives in the last part only, and is a lord from one of the parts before.
- **The castle of the day** is one part, another each day.
- **The lost door of Osbert** is only in the first part of a run.
- **Tricks of upgrades** ("once in a castle") begin anew in each part.
- **Gold** grows a little from part to part. Feathers got a bit dearer, as a run pays for up to five parts now.
- **Music:** the great crest is kept for the last lord of all.

## Measured

Eight families of decent bots, sixteen heirs at most. `npm run balance legacies` and `npm run balance parts` tell it anew.

| Part | come in with health | beat its lord, of those who meet it | get through, of all who come in | minutes | gold | first beaten by heir, in the middle |
| ---- | ------------------- | ----------------------------------- | ------------------------------- | ------- | ---- | ----------------------------------- |
| 1    | 100%                | 55%                                 | 51%                             | 3.6     | 815  | 4                                   |
| 2    | 82%                 | 72%                                 | 68%                             | 4.1     | 823  | 6                                   |
| 3    | 86%                 | 85%                                 | 85%                             | 3.5     | 891  | 7                                   |
| 4    | 85%                 | 73%                                 | 73%                             | 3.4     | 989  | 9                                   |
| 5    | 90%                 | 50%                                 | 50%                             | 4.1     | 1105 | 10                                  |

- The first six heirs bring home 170 to 1900 gold each, and buy one to three feathers each in the first evening. A whole run pays about 4600. All
  feathers cost about 183,000.
- Setting out in the second part with 6000 gold spent, 19% got through it, for 1016 gold in 4 minutes. From the top it was 870 gold for the first part, and
  whoever came to the second part from there was stronger. Straight into the third part or further, that family never got through. This was measured before the last change of numbers, and by then
  the deeper parts were a little easier than now.
- Not measured again: beginners and experts.

## The two rounds of ten

**First round, all mended.** The way didn't stand out from the hall. The light of the arch ended in a hard line. The last lord's end was cut short by the
camera. The page of the pause didn't say which part one is in. The deeper parts began in the colors of the lord before. The first
lord was a wall and everything behind him too easy. Gold ran away in the late parts. Some secrets had no place in a small part. The bot's own thinking changed the run that it
thought about. The sky of a part that was left stayed in memory.

**Second round, all mended.** The game stood still at the start of some runs, when the little windows that show a new hero's moves met a secret
door. A Moonbob could hang where a pillar was in the way of its swing. The same trap rooms came in every part: now each is at home in two or three. Deeper parts repeated
halls of the run before. The crest of the music came with the first lord. The last lords fell too soon after the first. Bots that were lost held up
the measuring, and most hits were blamed on spikes. The first rooms of a part were as gentle as the first of all. There was no film of the way deeper.

## What is weak

1. **No person has played it.** How long a run takes a person is a guess from the bots, which hurry.
2. Halls keep their own glass in every part. Only walls, sky, light and what lives there change, so a hall that two parts share looks much the same.
3. On a slow computer, the first room behind the page can take some seconds. The page waits for it, but not for ever.
4. The Stenotaph doesn't read out the Hundredwight yet. That asks for a poem and a picture of its own.
5. Shortcuts are hard on a family that has only just opened them. That is meant, but few will take them at first.
6. In a small part, now and then there is no hall with room for a champion (1 castle in 200), or a full house has only one.

## What should change in AGENTS.md

- **A new bullet:** "**A part of the castle:** one line in `src/sim/parts.ts`, with its lord, its name, its rooms and its foes, and its looks in
  `src/draw/parts.ts`. The last in the list ends the run. Add its hall to `BOSSES` in `scripts/balance.mjs` too."
- **To "A room" and "A foe":** "Say in `src/sim/parts.ts` in which parts it is at home. What is named nowhere is in all of them."
- **A new line:** "A `Run` is one part of a way. `onward(run)` gives the next one, and `carry.ts` says what comes along: whatever a hero keeps has to
  be named there."
- **To the commands:** "`npm run balance parts` tells how each part goes."
- **Under "Numbers":** "How much harder each part is stands in `src/sim/mettle.ts`."
