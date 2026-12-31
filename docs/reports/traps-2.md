# Six traps with a mind of their own, and two rooms that dragged

![The Dormitory of Stones](../shots/traps-2/dormitory.jpg)
![The Nine-Fifteen to Under the Bed](../shots/traps-2/nursery-line.jpg)
![The Room That Answers Back](../shots/traps-2/contrary-room.jpg)
![The Mending That Never Ends](../shots/traps-2/mending-room.jpg)
![Kindly Move Along](../shots/traps-2/move-along.jpg)

A clip of three of them: [traps-2.mp4](../shots/traps-2/traps-2.mp4). All of these are staged: the hero was put into the room, and in
the clip it goes the ways that the tests found.

## What was mended first

- **The Fine Desk and the Pendulum Loft.** The last foe of each can now be hit from where one already stands: the pewter's ledge
  is nearly twice as wide, so that there is room to plunge beside it, and the moonbob hangs lower. `noSearch.test.ts` holds that fast.
- **The Last Dance.** Once the boards are broken, a mirror on the wall shows a figure that dashes over the hole. It comes only then.

## The six traps and their rooms

| Trap               | What it does                                             | How it is turned around                                                  | Its room                                       |
| ------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------- |
| White-Gloved Usher | Comes down on whoever dawdles under it                   | Its bell pull brings it at once, on whoever is there                     | Kindly Move Along: an L of 3, a chest under it |
| Fourth Cuckoo      | Counts jumps. At the fourth, the bird sweeps that floor  | Choose the floor of the fourth jump, or strike its weights to count on   | Four Jumps to Midnight: 1 by 2, a climb        |
| Catching Yawn      | A row of stone sleepers snaps behind whoever wakes it    | Its alarm clock wakes the row under foes                                 | The Dormitory of Stones: 3 by 1, a chase       |
| Contrary Mirror    | Each blow comes back a moment later, on the far side     | Strike here, and it hits there. A blow on the mirror comes right back    | The Room That Answers Back: 1 by 2             |
| Darning Needle     | Follows the way that one went. It rests while one stands | Lead it through foes, knock it back, or strike its cushion to reel it in | The Mending That Never Ends: 2 by 2, loops     |
| Nursery Express    | Goes round the room when somebody stands on its line     | A blow on its front turns it, and its wagons spill silver                | The Nine-Fifteen to Under the Bed: 2 by 1      |

Each room uses its trap in three ways: to get past, for a prize in plain sight, and against its foes. There is always a way on that
does not need the trap, and nobody ever has to wait for one.

## Tests

- All nine heroes get through each trap room by each door, and with the prize, without being hurt. Each way that the search finds
  is now also **walked again by a hero of its own**. That showed a mistake: the copies of the search shared how fast the hero is, so
  the galloping warhorse was let through on ways it could never go. It gets through all of them honestly now.
- `bosses.test.ts`: no room but a boss's has a boss in it. I had put Dame Treble and the Huffkin into the Dormitory by mistake, and
  her doors were walled up. The bot that tries every door found that.
- A bot fought in each room, with bellguard, foxglove, miller and magpie, twice each. It took 6 to 30 seconds, once 64. It doesn't know these
  traps. They struck in nearly every fight, and hit foes in three of four. Of 48 fights it lost 2, both as the magpie.

## The two rounds of ten

What I mended after looking: the glove was a jellyfish, then a paw, and is a hand now. A ledge hid the face of the moon. The great windows
crossed the ledges. The arm out of the bed was a plank. The chest hid the mirror's face. A foe slept in front of the engine. The alarm
clocks hung on nothing, and so did the cuckoo's house. A jar hid what the cuckoo had counted. A bell pull hung before a ledge.

## What is weak

1. **No person has played these.** That each can be learned by looking is what I believe, not what I saw.
2. The mirror can be passed by without learning it. Only the chest and the foes give a reason to.
3. The Mending is the largest room, and its lower half is the plainest wall of the six.
4. The Dormitory costs a slow hero the most: the miller lost more than half its health there in one of two fights.
5. The six voices were measured and set as loud as the others, but I can't hear them.
6. The clip and the pictures have no foes that were beaten by a trap on purpose by a person.

## What a person should judge

- Whether the cuckoo's count is noticed before its first sweep, or only after.
- Whether running from the needle is fun, or whether one just stands still.
- Whether the usher at the very first door is a joke or a nuisance.
- How each wind-up sounds: the cuckoo whirrs and calls, the express lets off steam and whistles, the mirror plays a blow backwards, the
  thread of the needle is pulled tight, the usher taps and coughs, and the yawn makes one yawn.

## Outside of my job

- In `castle.test.ts`, a trap room had to be in a tenth of all castles. With sixteen of them that can't be, so each is now to come at
  least a third as often as the average.
- Each door has a test of its own in `unhurt.ts`, so that none takes much longer than two seconds.
- `src/draw/lessons/` can now show a lesson that only comes at some time, and in a size of its own.

## What should be changed in AGENTS.md

- **A trap** has no entry. Suggested: "`src/sim/traps/` and `src/draw/traps/`, a voice in `src/sound/traps.ts` with its level in
  `levels.ts`, a line in `felledLines.ts` and `feller.ts`, a plan in `test/sim/traps/plans.ts`, and a test. It says when it `harms`, never
  outside of its box. What one strikes to turn it on foes is its `far`."
- **Headroom**, under "A room": a hero jumps 3.7 cells and is 2.1 high. Leave 5 free cells between two stone floors, or it can hardly jump.
- **Marks of bosses**, under "A room": `h` and `t` are bosses, and their rooms shut. A test refuses them now.
- **A pewter** needs a ledge of 9 cells and 4 free cells above it, or nobody gets at it.
- **A lesson** may have `comes`, for when it is to be seen, and a `size`.
