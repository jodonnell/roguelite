# Two trap rooms: a word, and an oven

![The word is about to come down](../shots/traps-low/hush-warns.jpg)
![It has](../shots/traps-low/hush-stamp.jpg)
![The oven looks along its kitchen](../shots/traps-low/oven-light.jpg)
![Its door, about to be shut](../shots/traps-low/oven-door.jpg)

A clip of both: [traps-low.mp4](../shots/traps-low/traps-low.mp4). All of it is staged: a script held the keys, and the foes were stunned.

| Room | Part | What it tries | The answer | What it pays |
| --- | --- | --- | --- | --- |
| Quiet, Please (`quietPlease`) | The Quiet Floor | A press as large as the room stamps HUSH on the floor | Stand in the open belly of an H | 40, 50 and 60 gold for three good lines. Then it is still |
| The Oven Is Still On (`ovenDoor`) | Below Stairs | The oven opens its door, and its light burns | Run from shade to shade: blocks and shelves throw real ones | 130 gold for shutting the door with a blow, for good |

- **Seen before:** the letters hang in plain sight, and a sheet on the wall shows a little lamp standing in the first H. In the
  kitchen, the tiles are pale where the shade always falls, and a cook with both hands up is left on the wall where there is none.
- **The word moves on** by nearly three cells with each line, so nobody can stay where it was safe.
- **Against foes:** a lever beside the press brings it down at once, also when it has paid. The oven burns foes in its light.

## How to see it

`npm run sheets rooms quietPlease` and `npm run sheets rooms ovenDoor`. I have no seed for you: trap rooms come only once the family knows
the castle, so it depends on the save. Best heroes to try: the miller in the first, as the slowest, and the magpie in the second.

## Tests

All nine heroes get through both rooms by each door unhurt, reach an H from the worst place, and can shut the oven from its last ledge.

## What I mended after looking

The red glow filled the belly of the H, where it is safe. The lamps for good lines looked gray. The cook stood in the shade.
The edges of the light stayed after it was gone. The right ledges of the press were too high for the miller.

## What is weak

1. No person has played these. A script and the search of the tests have.
2. From the left end of the kitchen the oven is out of sight. One sees and hears its light first, and its door only later.
3. At its brightest the oven's light fills most of the screen with orange. A person should judge whether that is too much.
4. The last ledge before the oven has no shade on it: whoever is late there is burnt once.
5. The voices were measured, and I can't hear them. The oven's warning is close to that of the omnibus's trick.

## What should be changed in AGENTS.md

- **A trap** has no entry yet: see the end of `traps-2.md`. Add to it: "What is safe in a trap is never filled with red, not by a halo either."
