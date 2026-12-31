# Folk

![Six at supper, once all their tales are told](../shots/folk/supper.jpg)

A clip, 20 seconds: [folk.mp4](../shots/folk/folk.mp4). More: [Eft](../shots/folk/eft.jpg), [the jars](../shots/folk/nearly.jpg),
[the husband](../shots/folk/husband.jpg).

Six who live in the castle and don't fight. One is there in four of five castles, in a small room of its own behind the others, so
nobody has to pass it. Up talks, any of attack, jump or up goes on, down or Esc leaves. The mouse works too.

| Who                | What it offers                                                                                     | What to think about                          | The tale's end gives, for good                 |
| ------------------ | -------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------- |
| Bristow Tack       | A hedgehog who sells health, a harder hit or two moths, and haggles                                | He sniffs. Once more after that, he rolls up | The Receipt: a tenth more gold                 |
| Eft Evenhand       | A newt on stilts who bets 25 gold on the next room with foes: unhurt pays 70, quick pays 55        | Which bet fits the hero and the next room    | The Lucky Moth: takes a blow in every castle   |
| Ajar               | A lost door. It follows and points to its wall, and sits down when the hero is hurt                | Whether to fight with it about               | Supper, Kept Warm: 4 health in each new room   |
| Somebody's Husband | A portrait who answers one of three questions on the lord: less health, 60 gold, or the first blow | Which one helps against this lord            | A Stiff Letter: lords have a tenth less health |
| Mistress Selvage   | A spider who takes in or lets out: a quarter harder and frailer, or two fifths tougher and softer  | What kind of run this is                     | The Family Coat: 20 more health                |
| Duke Nearly        | A badger with three jars and labels. One label lies, 45 gold                                       | It can always be worked out                  | The Castle's Crown: hits a tenth harder        |

- **Tales** have four chapters, one for each castle. The later ones wait for deeds (won bets, ways home, jars). Each remembers the
  last heir by name, what that one did here and how it ended. They are kept in the save as `folk`.
- **The end:** once all six are told, all sit at one table in the kitchen that it began in. There is a toast that takes three blows.

## What I chose

- The first answer is always "Walk on", so whoever only presses on pays nothing. A test holds that for all six.
- Everything says what it costs before it is taken. Nobody is needed to win.
- The first heir meets nobody. At most three tales are open at a time, so that one goes on before it is forgotten.
- One bet in a castle, never on a lord. In a locked room it goes for all waves, with more time.
- The labels are quoted in the choices, so the puzzle can be solved from the bubble alone.
- A lectern, a stand and a bundle all come before talking, as they use up too.
- Blows do nothing to them but make them cross.

## What is weak

- The six keepsakes together are worth about two upgrades of each kind, and the balance bot doesn't have them. Count again.
- No page lists the keepsakes or who has been met. The family's page would be the place.
- The nooks are one screen with much stone round them.
- The figures are painted like the heroes, but keep the open eyes that they had, as their faces show six moods. No `lampEye`, no glow.
- Selvage's change is felt but not seen on the hero.
- The puzzle has one kind of rule. It may be too easy after ten castles.
- Ajar can't be led home while foes are left in the room of its wall. It says so only by not going.

## For a person to judge

- Are they funny the third time? All words are in `src/sim/folk/<name>.ts`.
- Is meeting somebody in four of five castles too often? `ALONE_ODDS` in `guests.ts`.
- Is a tale of four castles long enough, and is the supper worth it?

## Changed outside

- `castle.ts` and `rooms/template.ts`: a room of the kind "nook" and the mark `&`. It is hung on after a castle is built, from numbers
  of its own, so all else in a seed is as before. A test holds that.
- `run.ts` holds all still during a talk, `body.ts`, `state.ts`, `events.ts`, `legacy.ts`, `session/game.ts` and `main.ts` pass on what they know.
- `finds/seller.ts` lends `placesIn`. `view.ts` has the layers, `roomName.ts` waits for a talk, `hud/map.ts` shows a speech bubble,
  and `hud/coach.ts` is quiet during a talk.
- `score.ts` plays the calm piece in a nook. `sound/play.ts` has one plain sound for all.
- The tester meets the folk too, and answers at random.

## Sounds that are wanted

All come as the event `folk`, with who it is and `what` happened. A voice for each letter would be best, as a mumble:

- **Bristow:** sniffs and small dry clicks. A cork's pop when he rolls up.
- **Eft:** a quick, wet warble that rises at the end. A small fanfare when a bet is won, a sad trombone of glass when it is lost.
- **Ajar:** creaks, high for questions. A long, deep, happy one and a latch that falls when it is home.
- **The husband:** a low hum, as through varnish.
- **Selvage:** plucked thread, and scissors for each cut.
- **Nearly:** a small brass that aims for a high note and misses it by a little.
- **Keepsakes:** one chord for all, as this ends a tale.

## Found on the way, not mine

- `finds/cometOnALeash.ts` and `lastCandleEnd.ts` keep an `Infinity` in `lasts`, which the tester calls "no number" (seed 2018, mashing).
- The tester got the hero into a wall of `paperVault` (seed 3006, wandering, step 10903). Both were seen before the newest `main` came in.
