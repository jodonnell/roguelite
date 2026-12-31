# The great moments

No time, damage or move of the rules has changed. All of this is drawn, and two sounds go with it.

![The Tollcrab breaks](../shots/moments/boss-ends.jpg)

Before and after, side by side: [the great ones](../shots/moments/great-before-after.mp4) (last foe, champion, boss) and
[the small ones](../shots/moments/small-before-after.mp4) (four foes, a chest, the hero's end).

## What there is

- **A foe falls apart** as what it is made of: pages sail, wax sinks into a puddle, brass clatters, a ghost goes up, a judge
  topples from the feet. What is left gets darker, and lies behind those who still fight.
- **The last foe of a room:** lights fly from it to the window, and the window lights up as they arrive.
- **A champion:** its crown is thrown up, hangs there, and rings on the floor. The words are larger, and over the cards.
- **A boss comes:** its name is written across the window, and goes at its first wind-up. The pair gets its light too.
- **A boss turns:** the window flares up, light breaks out behind it, and dust falls from the roof.
- **A boss ends:** it stands for a third of a second with light breaking out of it, and then bursts.
- **The hero falls:** a small light leaves it and goes up through the dark. It comes down into the next heir at the first step.
- **A weapon or a spell taken** is held up in a wheel of light with its name. In a fight that is much shorter.
- **A chest** lets out a little light at each blow, and a fountain of it at the last.
- **More gold than anybody of the family had** is said under the gold, with a sound, and on the page after the run.
- **A door:** a few motes come in with the hero.

![A name for each boss](../shots/moments/boss-comes.jpg)
![A champion's crown](../shots/moments/champion.jpg)
![A light leaves](../shots/moments/light-leaves.jpg)

The hero's hurt and buying an upgrade were good, and I left them as they are.

## How it was checked

- Filmed step by step with `npm run film`, looked at, and mended twice. A few were also filmed with flashes and shaking
  turned off: the light is steady then, and nothing shakes.
- A test lets every kind of foe fall apart, and looks that nothing sinks into the floor or stays.

## Good to know

- `npm run film <scene>` films a moment step by step, `--calm` with the comfort settings on, and `--root=<other copy>` films
  another copy of the game, for before and after.
- The pictures begin in the middle of a fight, so the window over a boss still glows from its entrance at first.

## What AGENTS.md should say

- Under "Working here": `npm run film <scene>` films a great moment, step by step. The scenes are in `scripts/film/scenes.ts`.
- Under "Code": the great moments of a run are in `src/draw/moments/`, one file each.
- Under "A foe": it needs a line in `partings` of `src/draw/foes/comeApart.ts`, which says how its parts leave each other.
