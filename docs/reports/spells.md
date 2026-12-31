# Found spells

Seven spells to find, one at a time, on the key F or O (LB or LT on a gamepad). V stays the hero's own magic.
Pictures: `docs/shots/spells/` (`spells.mp4` shows all seven, half a minute at half the frames).

| Spell              | What it does                                                                                           | How it plays into the fight              |
| ------------------ | ------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| Paper Dart         | Moves the hero: it flies, folded up and safe, and is steered                                           | A blow out of it hits much harder        |
| Take It Back       | Turns something back: right after a hurt, the splinters mend the hero and one flies at the nearest foe | A reflex: the later, the less comes back |
| Spring Cabbage     | A trap: it flings the first foe that steps on it                                                       | Plunge onto it, and it is a trampoline   |
| Still Life         | Holds a foe still in a picture frame                                                                   | Free blows, also at what is guarded      |
| Down to the Wick   | Best when nearly dead: a flare, small when healthy, huge at the end of the candle                      | It has to be timed, as it gathers first  |
| Somebody's Bathtub | Odd and funny: a tub with somebody in it falls down                                                    | Hit it, and it slides through everyone   |
| Encore             | My choice: two gloves applaud, and each blow strikes once more in the same place                       | Rewards blows that are placed well       |

- **Finding them:** on a lectern in two of three treasure rooms, and after one of six won rooms. Up takes one and leaves the
  old one there. A bot met about one or two in a run of ten rooms.
- **Casting them:** only blows that hit bring the next cast nearer, by as long as the blow took, so quick and slow heroes fight
  as long for it. That was about two casts a room. Waiting brings nothing. A new spell is ready once, to be tried.
- **The witch** keeps two casts ready. The others keep one.

## What I chose

- A lectern keeps a spell with its effort, so swapping back and forth gains nothing. No spell is offered twice in a castle.
- What a spell takes is measured in plain blows of the hero, so upgrades and found weapons make spells stronger too.
- Bosses are held only for a moment, and never flung.
- A lectern keeps away from a weapon's stand, and a won room gives one of the two, not both.
- Candle and flare were called Candle End at first. As there is a find called The Last Candle-End, it is Down to the Wick now.
- Up opens a bundle or the shop first, and takes a spell once that is done. A won room with either gives no lectern.
- The witch's fireflies aren't in the registry: they are for `claude/knack-foxglove`. So Jar With a Loose Lid and Second
  Helpings change nothing in a found spell, and their hits don't bring the next cast nearer.
- On slopes the cabbage is planted along the ground and the tub leans, with its shadow where it will land.
- The key can be set in the options, as Found spell.
- **Champions:** Still Life holds one only for a moment, like a boss. That puts off its trick, which then goes on where it was. A
  cabbage flings one about a third as high, and not at all in the middle of its trick. A bathtub pushes it as little as a blow does.
- **Pairs and turns:** a frame or a fling parts a pair, as a blow does. A held foe is passed by when foes take turns.
- **Locked rooms:** a lectern comes only after the last wave, so nobody arrives on it. It is never on a gate, and the hoard keeps
  clear of it.
- **Shots that are hit back:** a ball of ink hurts the hero and is gone, or it goes back. So it is never returned twice, and one
  that is sent back brings the next cast no nearer. Nothing had to be changed for that; a test holds it fast.

## What is weak

- Nobody has played it with their hands. Times and costs come from a bot and from looking at pictures.
- Two finds come close to a spell: Echo in a Jam Jar repeats things as Encore does, and The Last Candle-End also shines when
  its owner is nearly dead. They work at the same time. Whether that is a nice pair or one too many has to be played.
- In `lecterns.jpg` the words overlap, as all seven stand side by side there. In a castle there is never more than one in a room.
- The echo of an Encore can be missed in a crowd, though its number is seen.
- The hero's pose while casting is small, and the same for all spells.
- The cabbage can fall off the edge of a platform, onto what is below. I left it, as it can be aimed so.
- Planted uphill on a steep slope, the cabbage is half hidden behind the hero until the hero moves.
- The coach at the top of the screen teaches the key once, and nothing shows how each spell is used best.

## For a person to judge

1. Does it feel good to strike out of the dart? It decides whether the dart is more than a second dash.
2. Is Take It Back too kind? It mends all of the hurt if it is cast within two thirds of a second.
3. Are two casts a room right, or should they be rarer and stronger?
4. Is F in reach while running and hitting?

## Sounds

Each has a plain note of its own (`src/sound/spells.ts`). What I would like to hear:

- **Paper Dart:** a sheet folded in three quick creases, then a flutter. Struck out of: the sheet torn.
- **Take It Back:** glass breaking, played backwards. The splinter hums higher the nearer it comes.
- **Spring Cabbage:** a squeak while it grows, then a big "boing" with leaves.
- **Still Life:** a frame knocked against a wall, then all goes dull. It creaks before it lets go.
- **Down to the Wick:** a wick that hisses while it gathers, then an organ chord, larger the less health is left.
- **Somebody's Bathtub:** a whistle that falls, a splash, a hollow clang, and somebody who hums on.
- **Encore:** two gloves clapping. The echo is the blow itself, but softer and without its low notes.
- **A lectern:** a page is turned. **Ready again:** two rising notes. **Not ready:** a candle that goes "fft".

## Changed outside the job

The hero's moves, how hits feel and the five heroes' numbers are as they were.

- `src/sim/`: `input.ts` (the key), `hero.ts` (it waits for the key), `hurt.ts` and `stepFoes.ts` (a held foe does nothing,
  harms nobody and can't guard), `stats.ts` (`casts`), `heroes/foxglove.ts` (two casts), `run.ts`, `room.ts`, `doors.ts`,
  `state.ts`, `events.ts`, `foes/foe.ts`.
- For champions: `turns.ts` and `pairs/stepPairs.ts` (held foes), `siege.ts` (the hoard keeps clear of lecterns) and `stands.ts`
  (exports `isInRoom`).
- `src/draw/`: `view.ts` (two layers), `effects/index.ts` (a line, for `effects/spells.ts`), `glass/lights.ts` (conjured things light the walls), `foes.ts` (held foes stand still),
  `hero.ts` (hidden as a dart), `heroes/moves.ts` (a pose), `hud.ts`, `hud/coach.ts`, `pages/keys.ts`, `pages/pause.ts`.
- `src/session/bindings.ts` and `src/draw/pages/bindings.ts` (a line each, for the key), and `src/sound/play.ts`.
- `test/tester/`: its hands cast found spells as well, and it counts what Take It Back mends.

## For the other branches

- `AGENTS.md` has no line on spells yet. I was asked by another session to add one, but as it holds the user's own instructions,
  that is for the user to do. It could say: "**A found spell:** `src/sim/spells/` and
  `src/draw/spells/`, a note in `src/sound/spells.ts`, and a test in `test/sim/spells/`. `spell.ts` has what they share."
- `claude/knack-foxglove`: keep `casts: 2` in `foxglove.ts`.
- New foes and bosses: `heldSteps` is counted down for them in `stepFoes.ts`, and their `act` doesn't run meanwhile. From weight 5
  on they count as heavy.
- New weapons: Encore asks `swingBox` and `plungeBox` where a blow goes. One that hits in another way needs a line there.
