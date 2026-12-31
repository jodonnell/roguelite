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
- **The stone:** hold the attack after a blow. The stone hits all around, faster and harder with time, but he can hardly steer. Once it is
  heavy no hit stops it, and landings hit the ground. Let go, and it flies out, hits hardest and drags him along. That is
  the risk: only a boom gets him out of it.
- **Feeding on fights:** blows, turning and fallen foes grind new flour, and each new room fills the sack.

## What I chose

- The turning is on the attack key, not on V, so that he can throw flour into his own stone while it turns.
- Flour is grey and lilac, not white: the first clouds outshone the foes. Only a lit one is bright.
- Booms do 0.6 of a blow. They are for moving things, and himself, and not for damage.
- His blow went from 20 to 17.

## Balance

The bot of `test/bot/` can't use a knack. With plain blows of 20 it already did best with him: 50% of runs won with 1800 gold spent, and
0% with each of the others, whose knacks it didn't use either (14 runs each). I taught it a little flour and stone in a copy that
isn't here. With blows of 18, over 28 runs, that got:

| gold spent | won, plain | won, with the knack | at the boss, plain | with the knack |
| ---------- | ---------- | ------------------- | ------------------ | -------------- |
| 0          | 0%         | 0%                  | 75%                | 86%            |
| 600        | 4%         | 11%                 | 93%                | 100%           |
| 1800       | 43%        | 50%                 | 100%               | 100%           |

These are few runs, so small differences mean little. Holding the stone without looking made him much worse: he never won. After this I
took off one more point, to 17, and did not measure that. He may still be too strong next to the others: measure again when all
have their knacks.

## What is weak

- Nobody has played it with their hands yet, only scripts and the bot. How the haul feels is a guess.
- In a big chain of booms it is hard to see foes for a third of a second.
- The marks of what comes suppose that he stays where he is, so they move along with him. What a foe does by chance is a guess too.
- The gauge hangs a little loose below the health bar. Its place is shared by all heroes.
- Found weapons (claude/bellguard) change reach and damage. The turning stone takes the damage, but keeps its own reach and looks.

## For you to judge

- Is the stone fun to hold, or does it start too often when a key is held too long?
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
| `round`  | the stone has gone round him once | a rumbling whoosh, lower and louder with `force`        |
| `haul`   | he let go, and it drags him along | a rope pulled tight, then stone scraping over the floor |
| `thump`  | he lands with a heavy stone       | a millstone dropped on wood                             |

## Changed outside of my job

- `stepFoes.ts`, `stepShots.ts`: flour slows what is in it. `foes/foe.ts`: a foe may have a `lag`.
- `loot.ts`: a cake no longer starts inside a low ceiling. The soak test of `main` found that with a bellguard, once this was merged.
- `hero.ts`, `strike.ts`: `refresh` and `hitIn` are exported.
- `src/draw/hero.ts`, `view.ts`, `heroes/knacks/look.ts`: a knack may show something behind the foes (`far`).
- New files: `src/sim/flour.ts`, `stone.ts`, `foresee.ts` and `src/draw/flour/`. `foresee(run, foe)` is of use for others too.
- The branch stands on `claude/knack-bellguard`, for the frame that all knacks share. Merge that one first.
