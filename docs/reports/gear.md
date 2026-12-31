# Gear

Twenty-four pieces to wear, in six sets and five tiers. They are found in the castle first of all. At home there is a wardrobe, where
heirs choose what to wear and the family makes what it lacks.
Pictures: `docs/shots/gear/` (`tiers.jpg`, `keep.jpg`, `wardrobe.jpg`, and `gear.mp4`: a fight, a find and its card).

## What there is

| Set          | For                         | Two pieces                                                   | Four pieces                                                                          |
| ------------ | --------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Night Porter | blocking and patience       | Stand still, and a door shuts before you. It takes one blow  | The door is thrown open when struck, hits all near, and your next blow is twice as hard |
| Late Post    | speed, and never being hit  | A feather for each foe that falls, for speed and harder blows. One hit, and all are gone | With five feathers, each swing sends a letter on ahead       |
| Sunday Bell  | one mighty blow             | The first blow on a foe is half as hard again                | Hold your blows for three seconds, and the next is three times as hard, and rings     |
| Lamplighter  | spells                      | A firefly flies out with your swings, and a found spell comes back twice as soon | Your knack or a found spell leaves a lamp. In its light, swings send out fireflies |
| Last Fair    | gold and luck               | A quarter more gold, and better pieces                       | Coins that you pick up are thrown with your next swings                               |
| Small Hours  | living on little            | Below half of your health, blows are a quarter harder        | Below half, hits give health back. Once in each room, a blow that would fell you doesn't |

- **Places:** head, body, hand, feet and a keepsake. Each set has four pieces and leaves one place free, so a whole set has room for one
  odd thing. Two and two is the other way to dress.
- **Tiers:** lead, brass, silver, amethyst and starlight. The metal of a piece and its frame tell which: more points on the frame, finer.
  How far into the castle, how much the family has done, champions, sieges, treasure rooms and lords decide how fine a find is.
- **Finding:** one waits in each treasure room. The last foe of a room leaves one now and then, and surely after a champion. A lord has
  one for the family. It hangs in a beam of its light, higher and brighter for each tier.
- **Never in a fight:** nothing falls before the last foe has. No card opens while anybody is left, or in the middle of a jump.
- **The card** says what gets better (up, sea green) and worse (down, pale violet), what is worn there now, and how much of each set there
  would be. Up puts the piece on and leaves the old one.
- **Scraps:** glass, lead, wax, brass and thread, by the kind of foe. They fly into a pouch beside the gold.
- **On the hero:** small, in glass, on hat, chest, hand, feet and belt. What sets do is seen around it: feathers behind the back, a bell
  that swings when it is ready, coins that go round, a door, a lamp, a small flame.
- **The keep page,** after a run: the family keeps one piece, or two if it won. The rest melts into scraps.
- **The wardrobe,** after the hen: a column for each set, a shelf for each place. An arrow is on what can be made now, a bar shows how
  near the rest is, and a panel says which foes leave what is missing.

## What I chose

- **One piece is kept, the rest melts.** If all were kept, a few runs would fill the wardrobe and finds would mean nothing. If none were,
  they would mean nothing at home. With one there is a choice after each run, and what isn't chosen still makes the next thing nearer.
- **The workshop makes only from sets that were seen,** and nothing of starlight: that has to be found.
- **Heirs take along few things at first.** Pegs in the wardrobe hold two, and three more can be made. So the castle dresses the rest, and
  each run is a little different.
- **Finds go with what is worn** three times as often, and fill an empty place twice as often. Without that nobody would see a whole set.
- **Putting something on never heals.** The health it adds is there at once, and goes again with it.
- **Up is for whatever is nearest:** a piece, a weapon or a lectern.
- The set for having little health is called Small Hours, as there is a find called The Last Candle-End.

## Balance

`npm run balance gear`, a decent player. There are only 15 runs behind each row, so a win more or less is chance; "boss left" says more.
With 500 gold spent, and the set worn from the start, in lead:

| Worn              | won | boss left, two pieces | won | boss left, four pieces |
| ----------------- | --- | --------------------- | --- | ---------------------- |
| Night Porter      | 20% | 37%                   | 40% | 17%                    |
| Late Post         | 27% | 33%                   | 27% | 34%                    |
| Sunday Bell       | 20% | 31%                   | 33% | 20%                    |
| Lamplighter       | 47% | 17%                   | 40% | 21%                    |
| Last Fair         | 20% | 37%                   | 33% | 27%                    |
| Small Hours       | 40% | 31%                   | 67% | 13%                    |

With nothing on it is 13% and 43%, and with whatever is found 47% and 27%. This was measured with the knacks and quirks in.

- **Families win early, with or without gear.** Six wore what they found: five had won by the second heir, all by the third.
  Six wore nothing: four had won by the second heir, all by the fifth. The aim in `balance.md` is heir 6 to 12, so the whole game
  is too easy for this bot, and gear adds a little to it. I left foes and upgrades alone: once all the new jobs are in `main`,
  they need one more round together. The numbers to turn here are `MIGHT` in `tiers.ts` and `PRICES` in `wardrobe.ts`.
- **All four of the Small Hours** did best in this round and in the one before it. If it does so again, lower `HARDER` or `WARMTH`
  in `powers/smallHours.ts`.
- **All four of the Late Post** did no better than two, in this round.
- **An heir wears** 2 pieces at the end of the first run, and nearly 4 in the second.
- **The first thing** could be made after the first run in 8 of 8 families. The first one is cheaper, or 1 of 8 had nothing after two.

## What is weak

- Nobody has played it with their hands.
- Weapons and gear lie there in the same way, but a weapon has its own words and not this card. I left the stands as they are.
- Feet and keepsakes are small on the hero, and hard to tell apart in a fight.
- The lamp of the Lamplighter asks one to stay in a place. The bot doesn't know that, so its numbers say little about that set.
- The wardrobe is one more page before a run. Enter on the door passes it by.
- In the cabinet, arrows are on many pieces after a few rich runs.

## For a person to judge

1. Is a find a moment? `tiers.jpg` has all five.
2. Can the card be read in one look, without standing still for long?
3. Does a whole set change how you fight? Try the Sunday Bell and the Night Porter first.
4. Is one piece kept too few, or just right?
5. Is there too much around the hero with the Last Fair and many coins?

## Changed outside the job

- **Rules:** `state.ts`, `events.ts`, `run.ts`, `legacy.ts` and `heirs.ts` know of gear. `hurt.ts` asks whether a door takes the blow, and whether
  a breath is left. `tricks.ts` asks how much harder a blow is. `stands.ts` keeps gear on when a weapon is taken, `finds/offers.ts` and up,
  `shots.ts` has a letter and a penny. With nothing worn all of it is as before: `own.test.ts` and `evenGround.test.ts` are untouched.
- **Session:** `game.ts` has the screens "keep" and "wardrobe".
- **Drawing:** `view.ts` (three layers), `hero.ts` and `heroes/figure.ts` (a dress), `hud.ts` (pouch and sets), `pages/pause.ts`, `pages/portrait.ts`,
  `pages/upgrades.ts` (where its door leads), `screens.ts`, `shots.ts`, `effects/index.ts`, `effects/look.ts`, `sparks/sparks.ts`.
- **Sound:** `play.ts` and `cues.ts`.
- **Tests and tools:** the bot and the tester put on what they find, and `npm run balance gear` is new.
- `AGENTS.md` is as it was. For its list: "**A piece of gear:** in its set in `src/sim/gear/sets/`, with its glass in `src/draw/gear/sets/`. What a
  whole set does is in `src/sim/gear/powers/`, and is drawn in `src/draw/gear/aura.ts`."

## For other branches

- **`claude/deeper`:** `gear.renown` and the screens from the start decide how fine a find is (`draws.ts`). Depth should be added there.
- **Secrets and trap rooms:** `lay` in `src/sim/gear/ground.ts` puts a piece somewhere, and `BETTER` says how much finer. The trap rooms came into `main` last,
  and I gave them nothing of their own: a piece lies there only as in any other room.
- **Knacks:** the Lamplighter's lamp is lit whenever a knack takes the press of the spell key (`hasBegun` in `powers/lamplighter.ts`), so a new hero's
  works too. The five knacks came into `main` while I worked: before them, that set lent a firefly to who had no spell.

## Sounds

Each has a plain note of its own (`src/sound/gear.ts`). What I would like to hear:

- **A piece comes down:** a wet finger on the rim of a glass, one glass more for each tier, and for starlight a choir far off.
- **Put on:** a buckle, cloth, then the light that goes on in it.
- **A set wakes:** its own three notes. Porter: a heavy latch. Post: a bicycle bell. Bell: the first stroke of a Sunday. Lamplighter: gas
  that catches. Fair: a barrel organ that starts. Small Hours: a match, struck in the dark.
- **The door:** shut, a soft oak thud. Struck, a knock. Thrown open, a slam that takes the room with it.
- **Feathers:** paper, a tone higher for each. All lost: a dropped bundle of letters.
- **The bell:** a hum that grows while it is held, and one great stroke.
- **Coins thrown:** a flick of the thumb. **The last breath:** all goes quiet, one breath in.
- **Scraps:** glass clinks, lead thuds, wax plops, brass rings, thread whirrs.
- **The melting pot:** a slow bubble, then a hiss.
