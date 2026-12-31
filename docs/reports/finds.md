# Finds

![Three cards](../shots/finds/cards.jpg)
![A plunge with five finds](../shots/finds/fight.jpg)
![Auntie Drizzle](../shots/finds/auntie-drizzle.jpg)
![The bookmark](../shots/finds/bookmark.jpg)

A clip of a chest and of a fight: [finds.mp4](../shots/finds/finds.mp4). All of these are staged: a room, finds and foes were put
together for them.

## What there is

- **Twenty finds**, one file each in `src/sim/finds/` and `src/draw/finds/`. They last until the hero falls. The Eggshell Crown is the
  only one that just changes numbers.
- **Four are bargains:** the crown (twice the damage, half the health), the wishbone (two cards from each bundle, a fifth of the health), the
  purse (a bite for 2 gold) and the table (a cake for 8 gold).
- **Where from:** the first chest broken in each treasure room has a bundle. Up opens it: three cards, or a little gold instead.
  Auntie Drizzle sits in a hall of two castles in three, under a shut umbrella until that hall is won. She sells two, for 60 and 110.
- **A run has up to four**, and more with the wishbone. A boss that doesn't end the run leaves a bundle too, but there is none yet, so that rule
  is there and hasn't been played.
- **Shown** in a row at the bottom left, where one hops when it acts, and told on the bookmark: a window of glass for each of five, dark until
  there is one. With more than five, the oldest share windows and only say their names.

## What the second round changed

- **With quick weapons:** the purse takes one bite of all it was given in the last 24 steps. Thunder strikes once a second, and harder. Quick
  hits are one beat to the metronome and one echo to the jar. The cushion begins anew after its fifth burst. The dragon breathes once at a
  time, and waits for a clapper that is held back.
- **Finds no longer stop time** with their hits, except when a foe falls. The echo and the metronome made a run weaker with the woodpecker and the
  pretzel by that.
- **A worn-out boss** of the pair takes double. The echo, the metronome and the purse counted that twice, and small harm not at all.
- **A fight can be read:** each foe has one number, and small harm goes to it. What strikes along with a blow only glints. The shadow's blow and
  lightning lie behind the foes.
- **Glass:** the bookmark's list is painted, the wishbone is new, and crown, candle and metronome are no longer grey.
- The bookmark says "Take or open" for up.

## Pairs

None is a rule of its own, except that steam doubles lightning. A card says so if the hero has the other one.

| together                          | what comes of it                              |
| --------------------------------- | --------------------------------------------- |
| Kettle, Thunder in a Sock         | Lightning strikes twice as hard in steam      |
| Kettle, Left-Behind Shadow        | One dash leaves both                          |
| Thunder in a Sock, Cushion        | A bounce bursts below and strikes from above  |
| Potter's Apology, Pickled Bees    | Foes leave jars, jars have bees               |
| Potter's Apology, Gander's Cough  | Jars are gold, gold is eggs                   |
| Echo, Metronome                   | An echo counts, so the third hit comes sooner |
| Table for One, Dragon's Leftovers | Each room won brings fire for the next        |
| Spare Tomorrow, Candle-End        | One gets up burning                           |
| Eggshell Crown, Candle-End        | One soon burns, and hotter                    |
| Bottled Sunset, Applause          | If the light fells one, the others clap       |

## How strong they are

The bot of `test/bot/` played with one find from the start, and upgrades for 5000 gold, where it wins about a third of its runs without any.
It never chooses and doesn't play towards a find. With so few runs, 12 points up or down mean nothing.

- **All twenty, 50 runs each, in the first round:** none 32%. Metronome 72, purse 60, thunder 60, tomorrow 60, comet 46, table 42, the rest
  28 to 40, crown and wishbone 16. Much has changed since, in the rules and in the castle.
- **Now, 60 runs each:** none 58%. Metronome and cushion 72, purse and echo 68, thunder 67, dragon 58, crown 50. The others weren't run again.
- **With each weapon, against foes that can't fall**, by how much more is dealt than without: crown 1.8 to 2.6 times, purse 1.45 with all of
  them (54 to 72 gold in half a minute, where it was 102 to 178), cushion 1.1 to 2.0, echo 1.1 to 1.6, thunder 0.9 to 1.4, metronome 0.9 to 1.6. Below 1 is
  chance: the same bot fights otherwise with it.
- **The bosses:** three fights with the pair, and two each with the Tollcrab and the Eiderdowager, for each weapon and seven or eight finds. The
  pair was always beaten, and at most a little slower than without the find. The other two weren't always beaten within two minutes, with or
  without finds. The Eiderdowager came with the last merge, and was hardly looked at by eye.
- The crown is still a bad bargain for a bot that takes many hits. The wishbone looks bad because the bot opens no bundles.

## What is weak

1. Finds were fought with each weapon and all bosses by the bot, and looked at in staged fights. Nobody has played whole runs with them by hand.
2. With six finds or more, the bookmark doesn't say what the oldest do.
3. A hero close to Auntie Drizzle covers part of her.
4. Thunder rests for a second, and nothing but its row at the bottom shows when it is ready.
5. In the large rooms, the Bottled Sunset and the Applause still reach foes that are out of sight.
6. The bot fought the Tollcrab and the Eiderdowager only twice for each weapon and find, so small differences there mean nothing.

## For a person to judge

1. Do finds change how you play, or only what you see?
2. Are 60 and 110 gold worth not taking home?
3. Is the crown worth it to somebody who is good at not being hit?
4. Is up to four in a run enough, and is the choice of gold ever taken?

## What each should sound like

They have plain sounds now, by the events `find` (with its name), `nip`, `bundle`, `cards`, `browse`, `gained`, `umbrella` and `tooDear`.

| find               | sound                                                    |
| ------------------ | -------------------------------------------------------- |
| Sunset             | a cork, then a warm chord that opens                     |
| Comet              | a small hiss, with a yap in it                           |
| Dragon's Leftovers | a burp that catches fire                                 |
| Cushion            | a spring, a note higher with each bounce                 |
| Crown              | a crack of eggshell when it is taken                     |
| Gander's Cough     | a honking cough, then a wet crack                        |
| Wishbone           | a dry snap                                               |
| Echo               | the hit again, from inside a jar                         |
| Applause           | a few gloved hands                                       |
| Candle-End         | a cold flutter, quiet, as it goes on                     |
| Late Clock         | a tick for each late bit, a shy ring when it is forgiven |
| Shadow             | a whisper, then a swish played backwards                 |
| Bees               | a grumpy buzz, and a short one for each sting            |
| Potter's Apology   | a jar set down with care                                 |
| Purse              | a clasp that snaps, and a swallowed coin                 |
| Kettle             | a whistle that starts too late                           |
| Thunder in a Sock  | thunder, muffled by wool                                 |
| Spare Tomorrow     | paper torn, then a cock crow far off                     |
| Table for One      | a small bell and a plate                                 |
| Metronome          | tick, tock, and a thump                                  |

The bundle is cloth and a clink, a card a finger on glass, and the umbrella a whoosh with rain on it.

## What I chose

- Finds hear the events of a step after all else has moved. So `hero.ts`, `hurt.ts` and `strike.ts` are as they were.
- **Up is for whatever is nearer**, a weapon or a find, and only that says so. Auntie Drizzle sits down away from weapons.
- A chest of a treasure room gives a bundle, while a weapon stands in the open.
- What a find does by itself is as strong with every weapon. Only the echo, the purse and the metronome go by how hard the hit was.
- Of a pair of bosses, the first to fall leaves nothing.
- What a find hits doesn't stop time, or for 4 steps if a foe falls by it. One step has at most 120 events heard, so pairs always come to an end.

## Changed outside the job

- **Rules:** `state.ts`, `events.ts` and `run.ts` (finds, and up).
- **Session:** `game.ts`: a mouse and Enter choose a card.
- **Drawing:** `effects.ts`, `view.ts`, `things/crowd.ts`, `hud.ts`, `hud/coach.ts`, `screens.ts`, `pages/pause.ts` (the panel moves aside for the
  list), `pages/plates/pause.ts` (the list is cut on it too), `sparks/numbers.ts` (`isQuiet`), `pages/plates/index.ts`, and `stands.ts` (no "Up: take it" while up opens something).
- **Sound:** `play.ts`.
- Commit `c9a05b4` holds more than its message says: also the twenty emblems and all that finds draw in a fight.
- `AGENTS.md` is as it was: those are the instructions for all sessions, so its owner should put this in. For its list: "**A find:** `src/sim/finds/` and `src/draw/finds/`. `on` answers to what happened, `step` does
  something in every step, `change` changes the stats. Two that are wonderful together get a line in `pairs.ts`."

## For other branches

- **Gear and whoever changes stats in a run:** put a new object into `run.stats`, and the finds change it again by themselves. Changing the old one works too.
- **Bosses:** the last one in a room leaves a bundle, if the run goes on.
- **Heroes and spells:** a hit that goes through `hurtFoe` is heard by the echo, the purse and the metronome.

The browser tests need the Chromium of the Playwright in the repo. The cloud has an older one, so there I ran them with that. All 13 pass.
