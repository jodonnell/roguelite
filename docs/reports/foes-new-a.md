# Five new foes for the ground

![The five at ease, warning, striking and at rest](../shots/foes-new-a/five.jpg)

![A pin jumped, a verdict, a potato that rolls, and a beetle that gets oiled](../shots/foes-new-a/play.jpg)

A clip of each, 25 seconds in all: [five.mp4](../shots/foes-new-a/five.mp4).

| foe             | mark | home     | what it asks                                     | wind-up, in steps          | surprise                        | weakness                                                                                    | joke                                        |
| --------------- | ---- | -------- | ------------------------------------------------ | -------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------- |
| **Crumbailiff** | `r`  | kitchen  | Must you cross here? It guards a mat, no more    | 38, the lane glows         | Its rolling pin comes back      | Get in behind the pin. Thrown off its mat, it is lost and harmless                          | A pork pie defends one crumb                |
| **Pewter**      | `p`  | chapel   | From where do you hit it? Its front clangs       | 42, its landing glows      | It rears up, and shows its back | From above, from behind as it rears, or on its back, where it stays however often it is hit | A pew that has been sat on for long enough  |
| **Gavelkind**   | `u`  | library  | Where do you stand? The floor flies up there     | 50, aimed for the first 24 | It hits friend and foe alike    | Its head is stuck in the floor for a good while after that                                  | "Guilty!", before anybody has said anything |
| **Fortywink**   | `f`  | kitchen  | Can you fight without noise? Each swing wakes it | 5 eyes, and then 50        | It bounces, and rolls over foes | The first blow in its sleep counts three times                                              | A potato with five eyes, all of them tired  |
| **Slipsmith**   | `i`  | workshop | Whom do you hit first? It oils the others        | 46 to oil, 36 to squirt    | The oiled hardly rest           | When it falls, all that it has oiled slip                                                   | "Whoops!"                                   |

## Meant to be met together

- **Crumbailiff and puddlewick** (`giantTable`): wax drives you onto the mat. The hardest pair for its size.
- **Pewter and candleback** (`bellRopes`): one makes you jump, the other wants you above it.
- **Gavelkind and candleback** (`bookStairs`): lure the one onto the spot of the other.
- **Fortywink, candleback and omnibus** (`sunkenKitchen`): fight them away from the potato, or wake it and jump.
- **Slipsmith and buttress** (`dryDock`): a ram that is hardly ever dazed, until the can falls.

Five existing foes also bring one of them along (`goesWith`). None of the five has a champion or a trick for two yet.

## How they look

All five are painted as `docs/art/standard.md` says, with the eyes from `src/draw/foes/lamps.ts`. Their outlines and moves are as they
were, except that the Crumbailiff now holds its pin upright, like a pike: across its shoulder it hid the face. What they do to the
floor, such as the mat and the oil, is not painted yet.

## What I chose

- The oil makes rests and pauses three times as short, and never a wind-up or a strike: what is seen coming stays as it was.
- A wind-up that harms nobody, as when the can oils a friend, has the red sign too, as the dingle's has.
- With slower foes, in the settings, the potato misses some noises, and so sleeps more soundly.
- What foes do to the floor is drawn behind all of them, in `src/draw/grounds/`, one file for each.

## Sounds they should get

All of them have a plain voice now, and the events have plain sounds.

| what                         | how it should sound                                                          |
| ---------------------------- | ---------------------------------------------------------------------------- |
| Crumbailiff                  | A stuffy little cough, then wood that rolls away and comes back, louder      |
| Crumbailiff, lost            | A thin wail, as long as it runs                                              |
| Pewter                       | A creak that rises until it tips, a hollow clank, and paws that scrabble     |
| Gavelkind, `verdict`         | Boards that rattle ever faster, then one knock of wood and a crack of planks |
| Fortywink, asleep            | A snore with a whistle in it, that stops short with each eye                 |
| Fortywink, `peep` and `bonk` | One note higher for each eye. A dull thump in the wall, like a dropped sack  |
| Slipsmith, `oiled`           | Two pumps of a can, and a wet glissando up                                   |
| `slip`                       | A squeak that slides down, and a thud                                        |

## How it was tried

- A bot that plays decently fought each of them 14 times in an even hall, and each pair. Health lost, of 115 or so: Crumbailiff 0
  to 1, Pewter 3, Gavelkind 3, Fortywink 0, Slipsmith 1. The old ones cost it from 0 (biter) to 13 (omnibus). The pairs cost 5
  to 14, gavelkind with omnibus 17, slipsmith with omnibus 20. The pairs with the last two were fought before the pew stayed
  down and before `main` took out blows that count more on some foes.
- Pewter with puddlewick cost 39 and felled the bot twice in 14 fights, so they no longer go together.
- All moves were looked at in a browser, frame by frame, also on the slope of `dryDock`. Painted, they were looked at in each mood
  and in the fights of the clip, but not again on a slope. No person has played any of it.

Mended after looking hard at them, worst first:

1. The Crumbailiff could be hit from beside its mat without ever answering. It keeps out of reach now.
2. Each blow put the pew back onto its feet, so that the Magpie had to make it fall seven times.
3. A potato that was refused its turn forgot its fifth eye, and never rolled.
4. The verdict was heard again and again while it waited for its turn.
5. The snore bubble was still there in the wind-up of the potato.
6. The pew seemed to spin once around in a single step if a blow stopped it halfway.
7. Painted, the Crumbailiff's pin hid its face, and then lifted it off the floor.
8. The nightcap was as flat as a sausage, and the pie and the gavel were so plum in the shadow that they weren't of crust and wood.
9. The pew threw more light on the floor than all others.

## What is weak

- **The Gavelkind's wig slides over one of its eyes** while its head is stuck. It is meant so, but the face is harder to read.
- **The Crumbailiff and the Fortywink are easy alone.** They are meant to be: both only matter with others about.
- **The pew lies nearly level on a slope,** as other foes do, with two paws a little in the air.
- **The can's wind-up shows the red sign also when it only oils a friend.** So does the dingle's.
- **Only five rooms have them,** each once. Rooms that are wide and high could give the pie a bridge, and the potato a slope.
- The bot now and then gave up on a leaflet or a pew far away. A person wouldn't.

## What a person should judge

- Whether it is fun or a nuisance that every swing wakes the potato.
- Whether one sees soon enough that the pew is soft from behind only while it rears.
- Whether oil that makes foes rest three times as short is too much with two buttresses.

## Changed outside of my job

- `foe.ts`, `stepFoes.ts` and `run.ts`: hard parts that no blow goes through, foes that trample others, and oil.
- `events.ts`, `play.ts` and `effects/foes.ts`: five events, `verdict`, `bonk`, `oiled`, `slip` and `peep`.
- `src/draw/foes.ts`: a view for `src/draw/grounds/`. Five rooms have one other foe each.
- `hatLover.ts` and `story/foes.ts`: a hat and three lines for each.
- `siege.ts`: a wave no longer sets a foe down right beside the hero when there is no other place. It stays away instead. That was so
  in `main` as well.
- No hero, and nothing in `hero.ts` or `hurt.ts`.

This VM was set up for the branch `claude/foes-new-a-5e9887`. All of the work is on `claude/foes-new-a`, as the job says.
