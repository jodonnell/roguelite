# When a lord can be hurt

Whoever lies open now has one sign, the same for every lord and for the hunter. No number and no timing of the rules
has changed. In `docs/shots/open-signs/` are all, shut and open, the Tollcrab's floor before and after, and a clip with sound.

## What is seen and heard

- **Open:** a warm light from behind it and a gold edge where it was red, and large stars that circle over its head. Each
  star is a third of a second, and they go out one by one, so one sees when to step back.
- Its life bar shines where the next blows take from, and that piece shrinks with the time. Two clear notes up say "now!".
- The Tollcrab also slumps, tips its bell back and hangs its tongue out. The others had such poses.
- **Shut:** a small gray spark, a small gray number or "clank", a dull sound, and only what guards it lights up, like
  steel. Before, it was a gold "clang!" with gold sparks. It is so for every guard now.
- A blow at a lord that does less than 65% of what it could counts as dull too. It still does what it did.
  So it is with the Butlerfly just after he has served, and with the Insomniarch on his feet.
- **The first time:** "Now!" stands over it, once in a fight, until the player has struck a lord that lay open. Then never again.
- Less glare: no large gold ring as a lord comes to grief, and half the splinters. **The Tollcrab's floor:** standing shards are dark and have no white heat. Waves are as bright as before. If three or
  more things fall at once, their marks are small and thin, and bright only at the end.

## How each of them opens (`opening` of each foe, asked with `openingOf` in `src/sim/foes/opening.ts`)

- Tollcrab, Huffkin, Treble: as they rest. Butlerfly: as his tower sways, and under it. Insomniarch: deaf, or dozing.
- Tallboyar: as he gasps. Hundredwight: thrown, on his back, reeling, hanging or hugging. Bridegone: after each fall.
- Stenotaph: caught out. Notarantula: when a gift has hit it. Nobody: with light on his face. The hunter: as it breathes.
- **Eiderdowager is never really shut.** A blow does as much at any time. Her sign says "safe now", not "more now".
- **Not signed,** as they hurt at the same time: the Tallboyar leaning over, the hunter's open purse, the bending ear.

## To know

- In half a minute our bot got the Insomniarch never open and the Butlerfly once. They and Nobody are set up for the films.
- I looked at stills of all, small and in gray: each opening is seen at once. With fewer flashes I looked at the Tollcrab
  only, and with thorns and many shots at the Butlerfly only. There too.
- No person has tried it: whether one strikes more often in time now needs another recorded fight.
- `tell.test.ts` takes 4.3 of its 5 seconds on main already, and fails on a busy machine.

## For AGENTS.md

- **A foe:** a lord says in `opening` when it lies open, and how long. Sign, bar and sound come from that. `guards` in
  its glass names the parts that light up as a blow does nothing.
