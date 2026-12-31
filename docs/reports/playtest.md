# Playtest

A critic plays the newest `main` and says what would make it better. The newest round is on top.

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
