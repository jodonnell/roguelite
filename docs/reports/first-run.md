# The first run

What somebody meets who has never seen this game, from the title to the second heir, and what opens after that.

![Windows that teach](../shots/first-run/windows-that-teach.jpg)
![The castle is dealt out anew](../shots/first-run/castle-dealt-anew.jpg)

- `docs/shots/first-run/opening.mp4`: the opening, 19 s
- `who-is-to-go.jpg`, `swept-up.jpg` and `first-purchase.jpg` in the same folder

## What there is

- **The opening**, 20 seconds without a word. A small crab without a house moves into the bell. With each of four tolls the castle
  is dealt out anew and loses light. The family is thrown out in a heap, and four of them agree that the fifth should go. Any key
  or click ends it, and it is shown once. The first room is painted meanwhile.
- **The first castle** is always the same (`src/sim/firstCastle.ts`). The Cloakroom: run, jump, hit. The Long Welcome: one Candleback,
  alone, behind a ditch where its charge ends. The Pantry Drop: drop and plunge. The Band Room: the map, and a drum to bounce on.
  The Spare Room: a weapon, and the dash. The Guard Room: three kinds of foes, and the bell. Then Supper for One and the Tollcrab.
  The first four can't be left without the one thing they are made for.
- **Windows instead of words.** Behind each such place hangs a window in which a small bellguard shows the move, by the real rules, with the
  keys below it. It turns to gold once you have done the same. They are data in `src/draw/lessons/index.ts`.
- **The first fall is funny.** A cross brush on two legs sweeps the bellguard onto a dustpan and flings him out.
- **The first purchase.** The first heir leaves 260 gold at least. The page points at the Cloud Boots, then at the way in. What was
  bought flies into the next hero as it sets out, and the first jump shows what it does. A gold star marks heirs of a new kind.
- **Setting out again** is next to the way out, with something the last heir left: its weapon, a chest if it won, or jars.

## What opens when

One table in `src/sim/almanac.ts`. To change the order, move a name to another heir. What is new to an heir is sure to be in its castle.

| Heir | Heroes, quirks | Foes | Castle | Feathers |
| --- | --- | --- | --- | --- |
| 1 | Bellguard, Storyteller | Candleback, Biter, Sloshpot | the first castle, the pretzel | |
| 2 | Foxglove, Miller, 2 quirks | Puddlewick | most rooms, 2 weapons | Cloud Boots, Whetstone, Porridge |
| 3 | Magpie, 2 quirks | Leaflet | Paper Bridge, bundles of finds, halls that lock | Deep Purse, Heavy Heels |
| 4 | Grandmother, 2 quirks | Moonbob | the pair of the organ loft, found spells, foes that work in pairs | Swallow Ribbon |
| 5 | 2 quirks | Buttress | rooms full of traps, the seller, the ladle, champions | Honey Thimble |
| 6 | 3 quirks | Dingle | the Eiderdowager | Nimble Wrists |
| 7 | 2 quirks | Omnibus | the weathercock | |
| 8 | 3 quirks | Overdue | the Sunken Kitchen | |
| 9 | 3 quirks | | the Pendulum Loft | |
| 10 | 2 quirks | | the Last Dance, the woodpecker | |

What isn't in the table opens by itself between the 4th and the 10th. The other feathers open by what the family has done.

## What I chose

- The first heir is always Barnaby Underbell, the bellguard: he is good at everything, and hiding in the bell always works once.
- `main` gave every hero a dash while I worked, so the Swallow Ribbon was no new move any more. The Cloud Boots took its place.
- No names of rooms in the rooms that teach: they lay over the windows.
- The first map is hidden until it is taken off a wall, and swells once so that one sees where it is.
- The crab in the opening is red, as it is the danger.

## What is weak

- **Nobody has played it with their hands.** I looked at it frame by frame. A simple script played from the start to the drum, and in
  a second go from the Guard Room into the large room. Nobody played the whole way to the boss in one go.
- The Spare Room can be passed by. Who does so sees no window for the dash, and gets the hint at the top in the second run.
- The Guard Room's window hangs in the middle of a fight. The bell is the hardest thing to learn from it, and its ring isn't shown there.
- From the Guard Room to the boss is only one large room. There are few fights before the Tollcrab for a first heir who is good.
- 260 gold is much for a first run, and speeds up the second purchase a little. Nothing else in the balance was changed.
- The storyteller's line about "yet another room" comes in the second room already.
- The Spare Room and the Guard Room look like any other hall. I made no new rooms to start in, though they were welcome.

## For a person to judge

1. Do you know what to do in the pantry, where one has to go down twice in two ways?
2. Is the opening clear: that the crab in the bell did it?
3. Is the fall funny the first time? It takes 5 seconds, and a key ends it after 2.
4. Is a first castle that is always the same dull if you delete the save often?
5. Halls lock from the third heir on, foes pair up from the fourth, and champions come with the fifth. It was the seventh, the
   sixth and the eighth, until the castle was to be harder. Is that too soon now?

## Sounds

All have a plain sound. What I would like to hear:

- **Opening:** the daybreak music stops dead at the first toll. Each toll lower and closer than the last, stone grinding after it. Tiny
  claws on slate. Five thuds of the heap, the last with a small bell.
- **Hat stack:** soft boxes tumbling, and one hat rolling on. **Doorman:** a snore, a grumble when hit, a yawn and a bolt.
- **Drum:** a big fat boom, and a rattle of the snare. **Wall map:** paper pulled off a nail.
- **Brush:** cross little steps, three pats, a scrape, a grunt, and a whistle that ends in a far clatter.
- **A window turns to gold:** nothing yet. Two quiet notes of glass.
- **An upgrade flies in:** nothing yet. A cork, backwards.

## Changed outside the job

- **Rules:** `castle.ts`, `company.ts`, `siege.ts`, `stands.ts`, `lecterns.ts`, `heirs.ts`, `finds/offers.ts`, `finds/seller.ts` and
  `pairs/stepPairs.ts` ask the almanac. `run.ts` knows how many have gone and what was left. `legacy.ts` keeps the weapon of each heir.
- **A mistake in `pairs/airMail.ts`:** a book could fetch a pot into a wall.
- **Drawing:** `room.ts` can prepare a room, `roomName.ts` skips the first rooms, `hud.ts` hides the map, `coach.ts` lost its first keys
  and tells of the dash before the knack,
  `moves.ts` and `nightfall.ts` know the sweep, `heirs.ts` has the star.
- **Sound:** cues for the tolls, and plain sounds in `play.ts`.
- **Tests:** browser tests start with an old family (`e2e/oldFamily.ts`). The tester enters rooms from the side of the start.
- **Heirs:** with the sixteen quirks merged in, what is new comes before what runs in the family.
