# Playtest

A critic plays the newest `main` and says what would make it better. The newest round is on top.

## Round 4, at b91dbe79

**First version: the films of the bosses and of three heroes are still being looked at.** Nearly everything is new since round 3.

**How it is now.** The rooms have become places: the pop-up book, the sleeping dog, the dry dock. The first castle teaches without a word.
But each good thing was added on top of all the others, and nothing was taken away. From the fifth heir on, each castle holds everything there is.
The game now needs less more than it needs more.

![Where is the miller?](../shots/critic/where-is-the-miller.jpg)
A miller late in a family, with six finds that I gave him. He is in the heap on the right.

![What comes between two runs, after a win](../shots/critic/eight-pages.jpg)

## Round 3, at 39ac8ccf

A short round, for the knacks of the heroes and the painted characters. The quirks came in while I wrote, and wait for the next one.

**How it is now.** Every hero now asks for something else, and one sees it within three seconds. That is the greatest step since I started.
But the miller wins far more often than any other, so for who wants to win there is one hero.

**Must not be lost**
- The witch's garden: the line of beads says where the fireflies will fly, and the lights go off between two flowers.
- The thread of the grandmother, bright even in the darkest room, and the thief who runs off with a foe's brow.
- The painted witch, magpie and candleback. They look like the window that the rooms were always painted as.

**Is every hero really played differently?** Yes. The witch prepares a place, the miller plays around his clouds, the grandmother ties foes together, the magpie
goes through them, and the bellguard waits for the blow. A clip of four: [knacks.mp4](../shots/critic/knacks.mp4).
**Which button is never needed?** V, for the miller. He won 26 of 37 boss fights without it, and 31 of 37 with it. The witch won 3 of 38 without
and 10 of 38 with it.

Boss fights won by a decent player who comes in unhurt:

| Hero | 700 gold spent | 2500 gold spent | Never won, in both together |
| --- | --- | --- | --- |
| Miller | 27 of 48 | 31 of 37 | |
| Bellguard | 11 of 52 | 20 of 38 | |
| Magpie | 13 of 49 | 12 of 37 | Tollcrab, 0 of 28 |
| Grandmother | 8 of 50 | 10 of 37 | Tollcrab, 0 of 30 |
| Foxglove witch | 3 of 51 | 10 of 38 | Organ pair, 0 of 30 |

### Findings, the most worth it first

**1. "I take the miller, he just wins."** (small)
- **See it:** the table. In the browser, seed 41, the first heir of the family was a miller. He won with nothing bought, and with that the game's goal was reached in five minutes.
- **Why:** who is offered a miller has no reason to look at the others, and all their new knacks go unplayed. The first win should be the family's, not the card's.
- **What I'd do:** his plunge does 1.4 times his damage, the bellguard's 1.2, and he has the hardest blow as well. I tried out three things, 80 fights each, with 700 gold:

  | As it is | Health 100 instead of 130 | Plunge 1 instead of 1.4 | Both |
  | --- | --- | --- | --- |
  | 56 won | 40 won | 26 won | 11 won |

  So the plunge at 1, and nothing else: that puts him next to the magpie and still first. His swing, which the user approved, stays as it is. **For the user to judge**, as the plunge is part of how he feels.
- **Touches:** `src/sim/heroes/miller.ts`, one number.

**2. "With her I needn't even try this boss."** (middling)
- **See it:** the last column of the table. My bot uses the needle and the seeds in a plain way, so a person will do better. But 0 of 30 is a wall.
- **Why:** which boss is up there is luck, and so are the three heirs. Together they can make a run that is lost at the door.
- **What I'd do:** first look at why, with one fight each: the grandmother and the magpie at the Tollcrab (it is open to blows only for moments, and my guess is that both do too little in one), the
  witch at the pair (my guess: they come from both sides, and her garden is for one place). Then give the knack a way in: a needle that holds in the shell, a theft that opens it, a flower that catches a note.
- **Touches:** `src/sim/heroes/knacks/`, `src/sim/foes/tollcrab.ts`, `src/sim/foes/treble.ts`.

**3. "What is there to see in here?"** (middling)
- **See it:** Supper for One (`giantTable`), seed 82, the grandmother. One comes in at the bottom, fights for half a minute on a bare floor in front of dark boards, and sees legs of a table.
  It is the darkest picture of all my rounds (20 of 255 in the middle). The supper, with its jelly, cake and candles, is two screens further up.
  ![Under the table](../shots/critic/under-the-table.jpg)
- **Why:** the lower doors lead here, and nothing on that floor is worth a fight: no furniture, and one color. It is the "box" that the user doesn't want.
- **What I'd do:** let the supper reach the floor: a dropped spoon to stand on, crumbs, the giant's slippers and the hem of a cloth to climb. And let light fall through
  the cloth, so that one sees that there is a feast above. Look at it after `claude/depth`, which brings light into rooms.
- **Touches:** `src/sim/rooms/giantTable.ts`, its drawing, and a piece of furniture.

**4. "Which of them is from this game?"** (large)
- **See it:** any fight with a candleback and a sloshpot. One is painted, with eyes that glow, the other is flat, with white cartoon eyes.
  ![Painted and flat](../shots/critic/painted-and-flat.jpg)
- **Why:** each looks good by itself. Together the flat ones look unfinished, and there are more of them.
- **What I'd do:** first those that are met most: sloshpot, biter, puddlewick, omnibus. The other two heroes before that, as one of the three on the page of heirs is nearly always flat now.
- **Touches:** `src/draw/foes/`, `src/draw/heroes/`, after `docs/art/standard.md`. If a session is on it already, take this as the order.

**5. "How do I dash?"** (small)
- **See it:** in the first run, the hint at the top shows V until V was used, and only then the dash. In a bellguard's run it still said "Duck into the bell, just before a blow" after two and a half minutes.
- **Why:** the dash is worth twice the wins (round 2), and whoever doesn't dare to try the bell never hears of it. V is the harder one to understand.
- **What I'd do:** the dash first, then V, and V when the first foe is near, as most knacks do nothing without one.
- **Touches:** `src/draw/hud/coach.ts`. `claude/first-run` teaches moves in windows. The order in its hints is the same, so check it there.

### The findings of round 2

All six are still there, as nothing for them has come in yet: Take It Back (1), what a spell does (2), halls without danger (3), words in the fight (4), cakes on spikes (5) and the
gate on the map (6). In 24 more runs of a bot, 2 heirs fell before the boss.

**How I played.** Films of all five heroes in the browser, 3 runs of a family there, and 30 runs and about 940 boss fights of a bot in the rules alone. It plays the bell and the theft as well as a decent
player might. For the seeds, the flour and the needle I gave it plain habits, and it never uses the turning stone: so the miller is rather better than the table says.
**For the user to judge:** how each knack feels in the hand.

## Round 2, at e69e01c

**How it is now.** The fights have got the peaks that they lacked: a locked room with its waves is the best minute of a run, and champions are
met with joy. Between those peaks the halls are still no danger, and nearly every heir falls at the boss. The words on the screen have not kept
up with all that is new.

**Must not be lost**
- The locked room: gates with a light for each wave, rings that show who comes and where, and the window that lights up more with each wave.
- Champions, their names, and "is no more" when one falls.
- The dash. It is used about 100 times a run, and is worth as much as an upgrade.

**What was asked most**

| Question | Answer |
| --- | --- |
| Do foes that take turns feel alive, or as if they queued? | Alive. With three or more in sight, three attack at once in 2% of the time instead of 11%, and nobody attacks in 39% instead of 38%. So nothing is lost but the pile-ups. A foe waits 0.2 seconds in the middle, and hurts are as many as before. |
| Is a locked room a thrill or a trap? | A thrill. 5 of 54 fell in one. Of those who came in with less than 70% of their health, 2 of 9 did, too few to be sure. One comes out with about 70% in the middle, after half a minute. |
| Does one find spells, understand and use them? | Found: in about half of the runs. Understood: not all (2). Used: yes, but one of the seven is far better than the others (1). |
| Do the bosses ask about as much now? | Nearly. The pair is no gift any more. The Eiderdowager is the easiest now. See below. |
| What does the dash change in a first run? | Little in the halls, much at the boss: with 700 gold spent, 31 of 162 fights won with it and 16 of 162 without, and most of that at the Eiderdowager (23 instead of 12 of 53). No first heir won in either case. |

Bosses won by a decent player who comes in unhurt (`npm run balance bosses`, 40 fights each):

| Gold spent | Tollcrab | Organ pair | Eiderdowager |
| --- | --- | --- | --- |
| 0 | 3% | 0% | 18% |
| 700 | 3% | 8% | 30% |
| 2500 | 28% | 25% | 57% |
| 8000 | 75% | 55% | 95% |

Mashing wins nothing. A family wins for the first time after about five heirs or more: the one I watched did with its fifth.

### Findings, the most worth it first

**1. "Take It Back, and I can't lose."** (small)
- **See it:** seed 41, heir 5, a miller, won so. Four times the boss hit, four times all of it came back, and the boss was hurt for it.
  ![Take It Back](../shots/critic/take-it-back.jpg)
- **Why:** with 2500 gold spent, 54 of 71 boss fights were won with it, 27 of 71 with no spell, and 28 to 38 with each of the others. It is ready
  about every ten seconds, and pays for being hit. Whoever has it need not learn the boss, and whoever hasn't got it had bad luck.
  A bot casts it in time each time, a person won't: so it is less for a person, but it asks for one key and no aim.
- **What I'd do:** mend half of the hurt at once, and let the splinter that hits the foe bring the other half. Or let it take twice as long to be ready.
- **Touches:** `src/sim/spells/takeItBack.ts`.

**2. "I pressed F and nothing happened."** (small)
- **See it:** take Take It Back or Encore from a lectern. What it does stands there, and nowhere else. Afterwards there is a key and a name, at
  the top and on the pause page. In seed 41, heir 2, the sentence was covered by the last foe bursting on the lectern.
- **Why:** Take It Back does nothing unless one was just hurt, and Encore nothing until one strikes. Whoever forgot the sentence thinks it is broken.
- **What I'd do:** write the sentence on the pause page, under the name. Let the hint at the top say when to press it, for these two: "F, right after a hurt".
- **Touches:** `src/draw/pages/pause.ts`, `src/draw/hud/coach.ts`. Neither `claude/pages` nor `claude/gear` does this yet.

**3. "Nothing before the boss can hurt me."** (middling)
- **See it:** of 55 runs of a decent player with 700 gold spent, 5 ended before the boss, and 3 of those in a locked room.
- **Why:** the way there is a walk for gold, and all the fear is in one room. Then a won hall is no moment to be proud of. The locked rooms show
  that halls can do better.
- **What I'd do:** let halls get harder the nearer they are to the boss: the last one before it always has a champion or a pair, and one foe more.
  Not more health for foes. First look at it with the five halls of `claude/champions` and the rooms of `claude/traps`, which may do much of it.
- **Touches:** `src/sim/castle.ts`, `src/sim/champions/`.

**4. "Get that sentence out of my fight."** (small)
- **See it:** seed 44, heir 1, the locked room. A weapon stands in the middle, its name hangs there through all waves, and whenever the hero runs
  past, two more lines open over the foes: "Throw it, and it comes home, hungrier..."
  ![Words over the second wave](../shots/critic/words-in-a-locked-room.jpg)
- **Why:** `claude/pages` takes the names of rooms out of the fight. This is the same thing once more, and it lasts for the whole fight.
- **What I'd do:** while there are foes, show only the weapon. Name and lines come when the room is won, or if one stands still there for a second.
  The last word of that sentence also falls into a line of its own.
- **Touches:** `src/draw/stands.ts`, `src/draw/lecterns.ts`.

**5. "The cake fell on the spikes."** (small)
- **See it:** seed 41, heir 2, the Toadstools, now a locked room: 44 of 115 health, and the cake lies at the left end of the spikes, with coins all along them.
  ![The cake is on the spikes at the left](../shots/critic/second-wave.jpg)
- **Why:** it is finding 3 of round 1, and worse in a locked room, where the cake is what one needs and there is no way out.
- **What I'd do:** nothing that falls stays on spikes: it bounces off to the nearest floor.
- **Touches:** `src/sim/loot.ts`. I found it on no branch yet.

**6. "Had I known, I'd have eaten first."** (small)
- **See it:** any locked room. The gates come down one step inside, while the room's name and "The gates are shut!" are both still up.
- **Why:** it is a thrill if one chose it. With a third of one's health it is a trap, as nothing on the map told of it.
- **What I'd do:** show a small gate on the map as soon as a door to that room has been seen. The shut gate itself is right as it is.
- **Touches:** `src/draw/hud/map.ts`.

### The findings of round 1

| Finding | Now |
| --- | --- |
| 1. Too little fighting | Better: 25 to 92 seconds before the boss in ten runs in the browser, about 55 in the middle, and 38 before. Over a third of castles still have three halls or fewer. `claude/champions` builds five. |
| 2. Bosses unequal | Mended for the pair. The Eiderdowager could ask for a little more. |
| 3. Spikes in a won room | Still there, see 5. |
| 4. Furniture hardly matters | Not measured again, as it is being made. |
| 5. The room's name over the fight | Still there (seed 41, heir 5, The Two Who Don't Speak). Mended on `claude/pages`. |
| 6. The hive is all gold | Still there, but its great window is clearly a window now. More is coming on `claude/quirks`. |
| 7. The same first room | Still there. |
| 8. Won rooms stay dark | Better in the Long Shelves. Still dark: the great fireplace (`flueClimb`), and the paper stage (`greatSpine`), which stays at night once it is won. Look again after `claude/depth`. |
| 9. Nothing new after a win | Not in `main` yet. |
| 10. Who felled the heir | Still not told. Mended on `claude/pages`. |

**For the user to judge:** whether F is in reach in a fight, whether the dash feels right in the hand, and whether Take It Back is as easy to
time as I think. Sound was left out, as asked.

**For `claude/tester`:** seed 71, heir 2, a grandmother: my bot stood in the won paper stage (`greatSpine`) for minutes and never got out. It may only be the bot.

**How I played.** 10 runs of three families in the browser, through keys only, with a delay of 200 to 350 ms, looked at in pictures. A clip of a locked
room: [locked-room.mp4](../shots/critic/locked-room.mp4). For the numbers, a bot played about 120 runs and 890 boss fights in the rules alone, with 250 ms.
It isn't a person: it gets stuck at times, and its aim is steadier. So compare its numbers with each other, and don't take them as a player's.

## Round 1, at 643f60f

**How it is now.** It looks like nothing else, and single blows and most warnings can be read at a glance. But a run has far too little
fighting in it: about 40 seconds before the boss, in a run of three minutes. How hard it is hangs mostly on which boss the castle drew,
and the great things in the rooms are lovely to look at and hardly matter to a fight.

**Must not be lost**
- The burst of glass and the light that comes back where a foe falls. Cellar Bend and the Toadstools, once won, are the best sight in the game.
- The red rim and the "!" of a wind-up: seen at once, also in crowded pictures.
- The humor and shapes of the great things: the dog on the porch, the aunt whose eyes follow, the barrow with the moon.

**What was asked most**

| Question | Answer |
| --- | --- |
| Do the great things help a fight or get in its way? | Neither. See finding 4. |
| Is anything unreadable? | The hive (6), and the first three seconds of a new room (5). |
| What is boring the third time? | The start of a run (7), and walking through won rooms (1). |
| How hard is it for a decent player? | It goes by the boss: the organ pair fell in 9 of 9 fights, the Tollcrab in 1 of 9 (2). |

### Findings, the most worth it first

**1. "I came to fight, and mostly I walk."** (middling)
- **See it:** any seed. In 12 runs in the browser there were 10 to 128 seconds of fighting before the boss, 38 in the middle, in runs of 147 to
  501 seconds. A hall is won in about 15 seconds. Nearly half of the castles have only three halls, and 2 is the least.
- **Why:** the fights are what the user loves most. `HALL_SCREENS = 8` counts screens, so since rooms grew, a castle has fewer fights and
  longer ways.
- **Do:** count fights as well as screens, with at least five halls in each castle. In halls of three screens or more, let a second group come in
  once the first has fallen, where the hero is and with a warning.
- **Touches:** `src/sim/castle.ts`, `company.ts`. `claude/champions` (locked rooms) and `claude/traps` add some of this: count again after they are in.

**2. "I won because I got the easy boss."** (middling)
- **See it:** decent player, mostly with 700 gold spent. Organ pair: 9 of 9 won, about 30 seconds. Eiderdowager: 4 of 14. Tollcrab: 1 of 9. In one
  family (seed 11), heirs 3 to 7 all won, four of them against the pair. An expert's first heir did lose to the pair (seed 32).
- **Why:** the first win should come with heir 6 to 12 and feel earned. Now it is a draw of lots, and says nothing of the upgrades.
- **Do:** bring the three together: the pair up in health and harm, the Tollcrab a little down in its first phase. Aim at the same share of wins
  for the same gold, and have `npm run balance` show a row for each boss. Or show on the map which boss waits, so that it can be planned for.
- **Touches:** `foes/huffkin.ts`, `treble.ts`, `duet.ts`, `tollcrab*.ts`, `scripts/balance.mjs`.

**3. "The room was already won, and the floor killed me."** (small)
- **See it:** `spikes-in-a-won-room.jpg`: Toadstools, seed 21, heir 1, grandmother, a beginner. From 77 health to 0 by six touches of the
  spikes in nine seconds, with no foe left. Coins lie between the spikes, and the throw back lands on spikes again. In the first 12 runs in the
  browser spikes took more health than any single attack (153).
- **Why:** it is the one death that teaches nothing, and the gold is the bait.
- **Do:** when a room is won its spikes fold away, as part of the light coming back. Until then, coins hop out of spikes, and the throw back goes
  to the last firm ground.
- **Touches:** `hurt.ts` (`touchSpikes`; ask first, as `hurtHero` is approved), `loot.ts`, the drawing of spikes.

**4. "I forgot that I could hit it."** (large)
- **See it:** the same seeds were played with and without all furniture, about 27 runs each: the same share of health lost, and rooms won about as fast.
  With a player who strikes everything within reach, it did about 1 in 200 of all harm to foes. That count misses what lands during the hero's own
  swing, and the bot never lures foes, so a person will get more out of it.
- **Why:** 27 rooms were rebuilt for these things. What pays in a fight will be remembered, what doesn't is scenery by the third run.
- **Do:** in each fighting room one thing that is worth luring foes to: they stand near it when one comes in, it fells common foes or stuns all,
  and it is ready again after some 10 seconds. The mouse trap (60 harm) and the clock that stuns are the models. Let foes set some of them off.
- **Touches:** `src/sim/furniture/`, the places of foes in `src/sim/rooms/`.

**5. "Move the title, I'm fighting."** (small)
- **See it:** `name-over-fight.jpg` and `.mp4`: Rose Court (seed 11, heir 1) and Overdue Fleet (seed 32, heir 1). For over three seconds the name and its
  line lie across the upper middle, behind foes that wind up and are hit. The letters are larger and paler than the foes. In Three Minutes, Soft
  the line under the name is partly hidden by the sand.
- **Why:** while there are foes, they are to be the brightest things. The first seconds are when one looks for them.
- **Do:** with foes in the room, show the name small at the lower edge, and let it go at the first blow. Keep the great one for rooms without
  foes, or show it once the room is won, as its reward.
- **Touches:** `src/draw/roomName.ts`, which `claude/traps` also changes.

**6. "Where is the wall?"** (middling)
- **See it:** `hive.jpg`: The Abdicated Hive, seed 31, heir 2. Walls, far wall, shelves, honey and coins are all the same gold combs. One finds
  out what is open by walking into it.
- **Why:** the lip of bright gold means "stand here" everywhere else, and here it is lost. It is also the room with the most to find.
- **Do:** walls in a dark, cold wax (plum or umber), and combs only on the far wall, darker and larger. Leave gold to lips and coins.
- **Touches:** the character of `honeyCellar` in `src/draw/glass/characters/`. `claude/depth` has a new mood for cellars: look there first.

**7. "This porch again."** (small)
- **See it:** every run begins in the Porch or the Scullery, without a foe. The fastest left it after 14 seconds, half of them within about 36.
- **Why:** in a game of many short runs, this is the part that is seen most, and nothing in it changes.
- **Do:** from the second heir on, let the hero come in next to the way out, with the first foes in sight or one room on. Four more starts of one
  screen, or something new on the porch after each death, such as what the last heir dropped.
- **Touches:** `rooms/porch.ts`, `scullery.ts`, `castle.ts`.

**8. "I won it, and it is still dark."** (middling)
- **See it:** `won-but-dark.jpg`: Long Shelves and The Moth Who Waits, both won, beside the Toadstools. Of 255, their brightest pictures have a mean of 38,
  those of the Toadstools 65 and of the Aunt 72. Both have small windows or none.
- **Why:** the light is the reward for a fight. Here it is nearly missing.
- **Do:** each room gets one great source of light that wakes when it is won: all lamps in the stairwell at once, a great window behind the shelves. A
  test could ask that a won room reaches a least brightness, near that of the Toadstools.
- **Touches:** `src/draw/glass/characters/`, `alight.ts`. `claude/depth` and `claude/backgrounds` are changing this light: judge it again there.

**9. "I won. And now?"** (large)
- **See it:** seed 11: after heir 3 had won, heirs 4 to 7 all won as well, in castles that were no harder. In the rules, a boss beaten opens
  two upgrades (after one and three wins) and gives a castle a little more color.
- **Why:** the grind needs something to grow towards. Without it, the first win is where one stops.
- **Do:** after a win, the family can choose to wake one more storey of the castle: more foes that attack together, a second boss before the last, and
  more gold for it. The window of the family shows how high each heir got.
- **Touches:** `legacy.ts`, `castle.ts`, the pages. Nobody seems to be making it.

**10. "What got me?"** (small)
- **See it:** the page after a death, any run. It tells rooms and gold, but not who felled the heir.
- **Why:** a beginner learns from it, and it is a joke that the storybook leaves out.
- **Do:** one line under the name, with the foe's picture: "Hob Inkthumb was felled by a hedge of spikes". Keep it in the family's window.
- **Touches:** `run.ts`, `legacy.ts`, `src/draw/pages/summary.ts`, which `claude/quirks` also changes.

### On its way, so not reported

Champions came into `main` just after this round was played, and are for the next one. Knacks of the heroes, new heroes, spells, quirks (the storyteller has few lines and says one of them all the time), traps, depth.
"Is every hero played in another way?" is worth asking only once the knacks are in.

### For the user to judge

- How the hits feel in the hand, and all that is heard. Neither can be told from here.
- Whether the rings of the Tollcrab's shrug are understood. They were its most frequent hit in the browser, but the bot doesn't learn, and a person does.
- Whether spending on finds or taking the gold home is a real choice: too few cards came up in this round.

### For claude/tester

- The bot of `test/bot/` can stand still for minutes in a room without foes: in the Porch (seed 32, heir 2; it wants gold on a shelf) and in the
  hive (seed 31, heir 2). A third or more of my runs without a browser stalled like that, so `npm run balance` may be skewed too. I didn't look for the cause.

### How it was played, and what that is worth

- Browser: the built game in Chromium, by its keys only, by the bot of `test/bot/` with 250 ms (beginner 350, expert 200), which I had also take
  weapons, cards and purchases. 12 whole runs of five families, and some 500 pictures, of which I looked at about 150. Two fights were filmed.
- **Not reached:** ten runs in a row (seven at most), every hero as often, and most of the rooms. All five families were cut short: two stalled, the others I stopped for lack of time.
- Without a browser: about 80 runs by the same rules, for findings 2 and 4. They share seeds. 34 of them stalled
  and were broken off, and count for no boss.
- So the numbers show the direction, not the size. The shares of wins are of 9 to 14 fights each, and mix runs with and without furniture.
- Rooms turn from flat shapes into glass late here, as there is no graphics card. I didn't count that.
- I changed nothing in the game. The driver isn't in the repository.
