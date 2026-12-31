# Deeper castles

A reason to go on after the first win: ten candles at the gate, a chronicle of 45 deeds, a castle of the day, and an ending in
three steps.

![The gate](../shots/deeper/gate.jpg)

## What there is

**Candles.** After the first win, the way into the castle leads by the gate. As many can be lit as the family has won with, and one
more; which ones is up to the player, from the first few. Each says in one line what it does.

| candle                   | what it does                                                                  |
| ------------------------ | ----------------------------------------------------------------------------- |
| The Timid Taper          | Honey cakes have legs and run away. Who catches one gets more of it.          |
| Cousin Grabbeth's Candle | A rival heir comes by balloon and nets your gold. Fell him, and it is yours.  |
| The Sore Loser           | The last foe of a room is much quicker, and pays double.                      |
| The Stubborn Stub        | Whoever falls leaves a glimmer, and gets up again once if nobody puts it out. |
| The Dim Relation         | It is dark, but for you, for danger and for where somebody has fallen.        |
| The Full House           | One more foe in each room, two that attack at once, and champions sooner.     |
| The Backtalker           | Your own blow comes back a moment later, from where you stood.                |
| The Hungry Room          | A mouth in the floor hunts you from room to room. Keep moving.                |
| The Lodger's Candle      | A second lord lives halfway, with one more storey and a hoard behind it.      |
| The Last Word            | The last lord gets up once more, among falling candles.                       |

Each also lets all that hits hurt more, by 10% for the first, 75% for five and 190% for ten, and pays 5 to 15% more gold. The gate
tells both.

**The chronicle.** 45 panes, 14 of them silly and hidden until they are done. Each gives something small of its own: some gold, a
little health, or a name that heirs can have from then on.

**The castle of the day.** The same castle, heir, upgrades and one to three candles for everybody on that date. The seed is worked
out from the date, so nothing goes online. Only the first try of a day pays, and the best is kept.

**The endings.** With the first win, with five candles and with ten, the castle is found out to be somebody who couldn't sleep.

![The last word](../shots/deeper/last-word.jpg) ![The third ending](../shots/deeper/ending.jpg)
![The chronicle](../shots/deeper/chronicle.jpg)

`docs/shots/deeper/candles.mp4` shows the cousin, the hungry room, the backtalker and the last word, one after the other.

## The numbers

`npm run balance candles` plays decent families that always light all they may, and wear and make what they find. In four of them,
the first win came with heir 1 or 2, and all ten candles were beaten by heir 17 to 23, with nearly every upgrade bought. They lost
15 of 19 tries with nine candles, and 5 of 9 with ten. With an even 10% for each candle they had won with all ten by heir 13 to 17
(measured one merge earlier): since the gear came, the rules alone aren't hard enough for who has everything. Four families are few,
so take this as a rough curve.

## What I chose

- **Two candles were made and thrown away:** a floor that gets hot where one stands (the Hungry Room does that, and with a face), and
  a draught that pushes (it took something from how the hero moves, which is not to be touched).
- **Finding 9 of the playtest,** one more storey with more foes together, a second boss and more gold, is The Full House and The
  Lodger's Candle. Not done: the window of the family doesn't show how many candles each heir had.
- The gate comes only after a win, so nobody sees it who isn't ready for it.

## What is weak

- The first dozen seconds of the dark: ledges far from the hero are dim on purpose, but a jump into the unknown happens.
- The candles at the top left are small. They are told apart by the color of the flame alone.
- With all ten, much happens at once. The bot copes; whether it is still fun is for a person to say.
- The Sore Loser and The Timid Taper are the plainest. They come first for that reason.

## What a person should judge

- Whether the Backtalker is fun or a nuisance: it punishes standing still after a blow, which some heroes do more than others.
- Whether Cousin Grabbeth comes too often. He comes at most once to each room.
- Whether the harm that grows with each candle feels fair, or like only more health with another name.
- Whether the deeds are funny.

## Sounds

All have a plain sound now. What they should be like:

- **A candle is lit:** a match, then a small sung note, higher for each that burns. **Put out:** two wet fingers.
- **A cake runs off:** quick pattering, and a squeak when it is caught.
- **The cousin:** a leaking balloon as he comes, a till for each coin, a long raspberry as he falls.
- **The sore loser:** a kettle that comes to the boil.
- **A foe gets up again:** its own voice, backwards and yawning. The glimmer swells first, and that must be heard.
- **The backtalker:** the swing of the hero again, thin and through the nose, after an indrawn breath.
- **The hungry room:** a stomach, louder as the mouth comes. A dry snap.
- **The last word:** the lord's fall, a pause, and somebody clearing a throat.
- **A deed:** a pen, and a small bell. **The castle of the day:** a cock crowing, sleepily.

## Outside of my job

Small hooks in shared files, as nothing there could do it: `castle.ts` (a lodger and a storey more), `company.ts` and `run.ts` (one
foe more), `turns.ts`, `stepFoes.ts`, `hurt.ts` and `loot.ts` (each asks one candle), `help.ts` (harm by the number of candles),
`heirs.ts` (gifts and names from deeds), `legacy.ts`, `game.ts`, `menu.ts`, the title page, the HUD, `view.ts`, `cues.ts`. The bot
and the testers know candles too. They found that who jumped under a slanting ceiling just as its feet passed a ledge was put into the
ceiling: mended in `body.ts`, with a test in `roofs.test.ts`. `wholeRun.spec.ts` now expects the ending after the first win, and `controls.spec.ts` looks for the options lower on the title.
With the newcomers of `main`, `newcomers.ts` leaves out whom only a candle brings, and what the family has done still counts for an
heir that changes its clothes (`stands.ts`, `gear/ground.ts`). With its secrets, `lay.ts` hides none with a lodger. `hero.ts` is as it was. In `hurt.ts`, nothing changes while no candle burns.
