# Wild run: two runs that are unlike the last, by choice

**Turned down after a player tried them. Their code, clips and pictures are gone: see [trials-out](trials-out.md).**

Only bots have played this: **nobody has felt any of it**, and nobody has heard its sounds. Without the address nothing
changes: `test/sim/wild/wild.test.ts` holds that. Each has a save of its own, so yours is safe.
## Eight ideas
1. **The last foe of a room gives up, and you can tie it to you.** Built.
2. **Your shadow learns four seconds of you, and does them again in each fight.** Built.
3. Leave one key at home, such as the dash, and another does twice as much. Good, and the next I would build.
4. Your gold is your body: a full purse makes you large and slow. Spared: it changes the feel of moving, which is approved.
5. ~~Start with everything, and give one thing away at each door.~~ Ten cards at once need a page of explaining.
6. ~~One rule of the house, for you and for foes alike.~~ Known from others, and the candles are near it.
7. ~~Lay the castle yourself, room by room, from cards.~~ Known from others.
8. ~~Wake the lord early, and it hunts you through its castle.~~ Known from others.

## `/?debug&fun=ribbon`: the foe on a ribbon
- **What:** the last foe of a room kneels with a white flag. Strike it, and it falls and leaves its gold. Press Up, and it comes along.
  It still wants to hit you, but its blows hurt other foes more. In later rooms you may swap it for the one that kneels there.
- **Try first:** win the first room, press Up, then stand so that a foe is between you and it. Then strike it into a crowd, and dash.
- **Why it may be fun:** every foe you know becomes a weapon that you must dodge. Which one you take decides how you fight.
- **Cost to build properly:** middling. Each kind of foe needs a look at what it does on a ribbon, and there are many.
- **Against it:** one more body close to you, so a crowd is harder to read, and your blows often meet it. Lords, champions and foes
  that split or help never kneel. It may be a pet that you forget about.

## `/?debug&fun=again`: your shadow does it again
- **What:** from your first blow on, your shadow learns four seconds of what you do. In each fight it does that again and again, from
  where you stand. If you both hit one foe at once, it counts for more. In a won room, hold Down to teach it something new.
- **Try first:** strike, jump, plunge, step back. Then fight so that your blows fall together with its own. Teach it a second dance.
- **Why it may be fun:** you make your own weapon out of your own hands, and then fight to its beat.
- **Cost to build properly:** small to middling. It doesn't learn knacks and fireflies yet, which make heroes different.
- **Against it:** landing together is rare by chance: a bot managed 1 to 18 in a run. It looks like Stenotaph's echo and the quirk
  Late Shadow. Shadows that repeat you are known from puzzle games. Who teaches it badly has a dull run until they teach it anew.

**I would pick the ribbon:** it makes you move differently from the first room on. In both, foes dare a little more, with no more health.
## Shared files that changed
`main.ts`, `game.ts`, `view.ts`, `effects/index.ts`, `sound/events/rooms.ts`; in the rules `run.ts`, `state.ts`, `events.ts`, `foe.ts`,
`shots.ts`, `hunter.ts`, `stepFoes.ts`, `turns.ts`, `hurt.ts`; in the bots `bot.ts`, `forecast.ts`, `tricks.ts`.
## For AGENTS.md, and what is left
- Add: "An experiment goes in `src/sim/wild/` and is asked for with `fun=<name>`", and "a film starts at step 60 of a run".
- Left: how hard either makes a whole run, all heroes with each, sounds by ear, and idea 3.
