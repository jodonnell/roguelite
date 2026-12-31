# The miller's knack

Flour that hangs in the air, and a stone that is hard to stop. `docs/shots/knack-miller/play.mp4` shows all of it.

## How to play him, for the page of heirs

1. Throw flour (V, also up, down or in a dash): foes in it are slow, and you see where they will strike.
2. Hit the cloud, and it goes up in a boom that throws foes, and you too: ride it over the room.
3. Hold the attack to keep the stone turning. It gets heavier, until you let go and it takes you along.

His blurb is now: "Fills the air with flour and sets it off. His stone is hard to stop."

## What there is

- **Flour:** three handfuls. A cloud keeps some of his speed, hangs for seven seconds, and halves the pace of foes and their shots.
  A foe in it that winds up has the way of its attack marked. In a dash, one handful lays a row of small clouds.
- **Booms:** a swing, a plunge, the turning stone or burning wax lights a cloud, and a moment later it goes up. Clouds that touch
  follow. It gets behind a shield, breaks barrels and shots, and does him no harm: it carries him, and gives him back his jumps
  and dashes.
- **The stone:** hold the attack. The blow comes as always, and then a ring closes around him pane by pane for a third of a second.
  Only when it is closed does the stone turn. Letting go before that costs nothing. The stone hits
  all around, faster and harder with time, but he can hardly steer. Once it is heavy no hit stops it, and landings hit the ground. Let go, and it flies out, hits hardest and drags him along. That is
  the risk: only a boom gets him out of it.
- **Feeding on fights:** blows, turning and fallen foes grind new flour, and each new room fills the sack.

## What I chose

- The turning is on the attack key, not on V, so that he can throw flour into his own stone while it turns.
- Flour is grey and lilac, not white: the first clouds outshone the foes. Only a lit one is bright.
- Booms do half of a blow. They are for moving things, and himself, and not for damage.

## With a weapon that he has found

Flour works the same with all six, and the pretzel lights it as it flies. He can turn whatever he holds: the picture is
`found-weapons.png`. With the weathercock and the ladle he holds the attack, as with his stone. With the woodpecker, clapper, steeple and
pretzel that means something else already, so he holds V on after a throw, and the attack key throws flour into it meanwhile.
Booms and turning are as strong as he is by himself, whatever the weapon does. Something longer than the stone hits a little less hard. Flour
is ground by how hard he hits, so the woodpecker doesn't fill the sack in a second.

## Together with the other knacks

**All five knacks are here**, on top of `main` with its large rooms, slopes, furniture, upgrades, options and the Eiderdowager.
`joined.jpg` shows four of them against her.

- **One way for blows:** `hitIn` and `hurtFoe` are told what struck: swing, plunge, slam, throw, shot or knack. Where `hurtFoe` is told nothing,
  it is no knack's doing, as with furniture or a found spell, and no knack answers to that. `ownStats(run)` is how strong a hero is without what it has found.
- **The duo of the organ loft:** `test/sim/knacks/duo.test.ts` plays all knacks against the two. It found three things, now mended:
  - Foresight looked at one of them alone, who then took the other for fallen.
  - A blow shared on the grandmother's thread could fell both at once. Now the one that is left always gets its last part of the fight.
  - The bot of `duetBot.ts` tried things out with the real knack, and not with a copy.
- When the bell turns the shots of the duo back, they glow like friends.
- **The finds:** no knack hears what a find strikes. Before, an echo in the turning stone ground flour as if the stone had hit.
  `test/sim/knacks/finds.test.ts` plays each hero with the echo, the purse and the metronome, alone and all three: they answer no more
  than once to each hit of flour, yarn, fireflies and the bell, and it comes to an end. With yarn
  they paid best, nearly three times the harm in a rough trial, as each foe on the thread counts. That was before the second round of finds,
  which lets them rest between quick hits.
- **The sparks:** all knacks draw with `src/draw/sparks/`. `glass/rings.ts` is gone. Their harm shows in the same numbers.
- **Slopes and large rooms:** what is thrown lands on slopes, hangs in them or bursts there, and flour, thread and the magpie's fire
  lie along them (`slopes.test.ts`).
- **Furniture:** every blow of a knack strikes it, and a hero who lands on it hems, tolls and thumps as on the floor. What is _thrown_
  still falls through furniture to the floor beneath.
- **The Eiderdowager:** a hero of each kind who only mashes, but can't be hurt, brings her down. Flour marks the way of her attacks, the bell
  turns her quills, the yarn takes the hero to her, as she is too heavy to be moved, and the magpie takes her cap (`eiderdowager.test.ts`).
- The magpie's report left open whether the bell can leave Dame Treble waiting for Huffkin. It can't: `duo.test.ts` tries it.
- A coin that fell through a door in the floor was lost. Now it comes to the hero (`loot.ts`). It has nothing to do with knacks, but
  a test found it here.
- The coach at the top tells the key of each knack once: `knack` in the hero's file.

## Together with champions, pairs and locked rooms

`champions.jpg` shows some of it. The tests are `champions`, `championShots`, `pairs`, `copies`, `siege` and `foresight` in
`test/sim/knacks/`. `feel.test.ts` passes, and nothing in it had to be changed.

- **The trick of a champion:** no knack breaks it off or moves the champion: not the bell's ring, a boom, a tug, a flower, the clapper or
  the moon. In flour it only goes on more slowly.
- **Otherwise** a champion is stunned for three eighths of the time of others, and thrown less far. Its wait for the next attack goes on and
  isn't begun anew.
- **A mighty blow** in a trick hits in full, and gets through guards. The trick goes on.
- **Stealing** in the middle of a trick works: the magpie gets the trinket and is out behind the champion, which goes on. Stolen
  before that, the champion can't begin its trick for one and a half seconds. It has nothing new on it for five, as with a boss.
- **The grandmother** can't pull one: she flies to it, as to all that is heavy. If she answers the strike of a trick, she gets through and
  hits hard.
- **Never held for ever:** a flower holds a champion for half a second, and not again before it has attacked.
- **Pairs and turns:** whatever stuns, sews, robs, holds or fells one of two parts them. Who was robbed finds no mate until it has its trick
  back. Who is stopped keeps no other from its turn.
- **The ball of Count Bottomless** leaves the bell as hard as it leaves a sword, once, and doesn't bounce on. Wax that was sent back leaves no fire.
- **Copies of Page One** leave no gold or health. They grind no flour, open no flower, have nothing to steal, and the needle goes
  through them. Nor does a flower shut for one.
- **Locked rooms:** all five mashed at every gate of ten castles, and none got out, into stone, or had a foe end up out of reach. A flower
  under a gate withers. A needle in a gate that opens gives its yarn back.
- Foresight counted as an attack of the champion, and saw nothing of pairs. Both are mended.

## Together with found spells

`claude/spells` is in this branch, as of its "Done: spells" (391e033). F casts them, V stays the knack. The tests are in `spells.test.ts`.

- **Encore** repeats a mighty blow, and one by which the grandmother goes through a foe, but without what the knack adds to it: no
  toll, no share on the thread, no second fine.
- **Take It Back** can be cast in the bell too, and while any other knack moves the hero. What the bell has caught cost nothing, so there
  is nothing to take back.
- **Still Life:** nothing drags what hangs in the frame. She flies to it, no flower is wasted on it, and stealing from it works.
- **The witch** keeps her two casts. Only her staff earns them, not the fireflies.
- A blow on the grandmother's thread earns a cast faster, as each foe on it counts as hit. I left that, as it is her way to fight.

## Upgrades that belong to one hero

`test/sim/knacks/upgrades.test.ts` plays each of them with the knack of its hero.

| Upgrade         | Together with the knack                                                                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Helm            | A blow caught in the bell in time makes the helm answer too, at half strength. It spends no tolls. Ducked too early, it stays silent; really hurt, it answers in full |
| Second helpings | The swarm flies on from its last flower to the nearest foes, one more for each level, each once. A foe that is alone is stung once more                               |
| Long look       | The harder thrust goes along the thread to all that are sewn to it                                                                                                    |
| Pocket          | A theft ends behind the foe, and that is where the pocket is open: steal, then stab                                                                                   |
| Sourdough spine | Turning the stone counts as a swing: no hit stops it, it costs no speed of the stone, and it hurts less                                                               |

- What an upgrade strikes by itself, the helm and the bramble garters, is a "find" to the knacks: none answers to it, so nothing goes in circles.
- The half strength of the helm is my choice. In full, ducking would have been better than any sword.
- Flames of the careless match set off flour.

## Balance

Measured before the stone waited for the ring, and before the other knacks were joined.

The bot of `test/bot/` can't use a knack, so I taught it a little flour and stone in a copy that isn't here. It is a clumsy miller, over
28 runs each:

| gold spent | won, plain | won, with the knack | at the boss, plain | with the knack |
| ---------- | ---------- | ------------------- | ------------------ | -------------- |
| 0          | 4%         | 4%                  | 82%                | 89%            |
| 600        | 0%         | 14%                 | 100%               | 96%            |
| 1800       | 36%        | 43%                 | 100%               | 100%           |

These are few runs, so small differences mean little. Holding the stone without looking made him much worse: he never won.

**He is strong before he has a knack.** In an earlier count of 14 runs each with 1800 gold, the bot won half of them with him and none with any
other hero, all of them without knacks. I tried a blow of 17, but `own.test.ts` holds it at 20, as it was approved, so I put it
back and took from the booms and the stone instead.

## What is weak

- How long champions are stopped, held or without their trick was chosen by reasoning, and only tests have played it.

- Balance wasn't measured again with all five knacks, the upgrades and the new boss together. The magpie's report has numbers for her.
- Nobody has played it with their hands yet, only scripts and the bot. How the haul feels is a guess.
- In a big chain of booms it is hard to see foes for a third of a second.
- The marks of what comes suppose that he stays where he is, so they move along with him. What a foe does by chance is a guess too.
- That V turns some weapons and the attack key turns others has to be learned. The game
  only tells him how to use flour.

## For you to judge

- Does it feel right that a theft in the middle of a trick pays, but stops nothing? Or should it be the one thing that does?

- Is the helm in the bell too good, or not worth noticing?
- Should his own blow go down from 20? The bot says that he is ahead of the others with it.
- Is the ring long enough to let go in time, and not too long for whoever wants the stone?
- Is the boom jump too good for getting around? It gets him about five cells up.
- Red is kept for danger itself, so the marks of what comes are pale pink. Are they still clear enough as a warning?

## Sounds wanted

All have the plain sound now, as "knack" events of "miller":

| what     | when                              | how it should sound                                     |
| -------- | --------------------------------- | ------------------------------------------------------- |
| `throw`  | a handful leaves his hand         | a soft dry puff, like a clapped cushion                 |
| `empty`  | V without flour                   | a slap on an empty sack                                 |
| `ground` | a new handful is ready            | a short grind that ends on a small bright note          |
| `kindle` | a cloud is lit                    | a spark, and a breath drawn in, rising until the boom   |
| `boom`   | it goes up; `force` is its size   | a great soft whoomp, deep and round, with a glassy tail |
| `ready`  | he holds the key, the ring begins | a low hum of stone that rises, and stops if he lets go  |
| `round`  | the stone has gone round him once | a rumbling whoosh, lower and louder with `force`        |
| `haul`   | he let go, and it drags him along | a rope pulled tight, then stone scraping over the floor |
| `thump`  | he lands with a heavy stone       | a millstone dropped on wood                             |

## Changed outside of my job

- For champions and spells:
  - `turns.ts` and `pairs/stepPairs.ts`: who is stopped or robbed. `shotWays.ts`: `sendBack` can be told the way, and friendly wax makes no puddle.
  - `foes/foe.ts` and `champions/leaflet.ts`: `isCopy`. `hurt.ts`: a copy pays nothing, and a blow of no kind is a "find".
  - `conjure.ts`: a reflex can be cast during a knack. `spells/encore.ts`: a blow that a knack cuts short.
  - `draw/shots/champions.ts`: their shots glow like friends once sent back. New: `champions/bearing.ts`, how a champion bears what is no blow.

- `stepFoes.ts`, `stepShots.ts`: flour slows what is in it. `foes/foe.ts`: a foe may have a `lag`.
- `loot.ts`: a cake no longer starts inside a low ceiling. The soak test of `main` found that with a bellguard, once this was merged.
- `hero.ts`, `strike.ts`, `hits.ts`: `refresh`, `awayFrom` and `hitProp` are exported. `hitIn` and `hurtFoe` are told what kind of blow it is,
  as the knacks and the found weapons each had a version of them.
- `src/draw/hero.ts`, `view.ts`, `heroes/knacks/look.ts`: a knack may show something behind the foes (`far`).
- New files: `src/sim/flour.ts`, `stone.ts`, `foresee.ts` and `src/draw/flour/`. `foresee(run, foe)` is of use for others too.
- The branch holds all of `claude/knack-bellguard`, `claude/knack-foxglove`, `claude/knack-grandmother` and `claude/knack-magpie`: only
  this one has to be merged. `test/sim/weapons/own.test.ts` is the same as in `main`.
- `run.ts`, `stepFurniture.ts`: the knack is told when the hero comes down on furniture. `grid.ts`: `slantAt`. `tricks.ts`: `ringBack`.
- `test/bot/`: a copy of a run to think ahead in has its own `struck` list for each shot of the hero.
- `test/tester/watch.ts`: it took some things for wrong that aren't: a foe that fell just as the hero left the room, half of all health gone
  with the crown, and the comet and the candle, which last for ever.
- `src/sim/furniture/index.ts`: the furniture is put together only when it is first needed (`allFurniture()`), as the knacks are. Blows,
  knacks and furniture call each other now, and which file was read first decided whether a piece was there.
- `src/draw/effects/moves.ts`: a knack may shake the screen.
- One commit has a wrong name: `bcbd749`, "Let loot fly out of the middle of a jar", is also a merge of `main`. An abort of that merge
  had failed. All checks passed on it.
