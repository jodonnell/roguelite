# The Hundredwight has thought about it

![He is tripped by his own ring](../shots/again-hundredwight/bowls-back.jpg)
![Plumb in the pan, and he in the air](../shots/again-hundredwight/plumb-pan.jpg)

A clip of both: [both.mp4](../shots/again-hundredwight/both.mp4). Also `bowls-jump.jpg` and `plumb-says.jpg` there.

## What there is now

Once the family has beaten him twice, he comes with a new idea about every second time. The first two fights are as they were.

- **"I have taken up bowling."** He sends his ring over the floor to the wall and back, and goes on fighting meanwhile. Jump
  it, or strike it: then it turns gold, rolls home too fast and trips him. While it is out, he can't swing it.
- **"This is Plumb. Even I look up to Plumb."** A sleepy lead weight hangs from the roof. He hauls it over the hero and lets
  go. Stand in the free pan and step out: Plumb lands there and throws him. Beside him, it lands on his head. Elsewhere it
  shakes the floor.
- He says the line as one comes in, with the ring or Plumb in sight. He carries 60 more gold than his usual 240.

**How to see it:** `npm run film boss-again-bowls` and `npm run film boss-again-plumb` (bellguard, seed 3, room `weighHouse`, a scripted hero).
In the game: beat him twice, then meet him again. That is about every second time.

**Is it fair?** Bots without upgrades. The middling bot had 12 fights per hero: 57 of 108 won as he was, 61 with the ring, 61 with Plumb. So
**it is not harder to win**: what one pays is health. Winners keep about 5 parts in 10 instead of 6. Fights last 43 s and
37 s on average, instead of 46 s. The best bot, 4 fights per hero, won 32 and 33 of 36, and every hero won with both ideas.

## What is weak

- The doorward has the hardest time with the ring: the middling bot won 1 of 12, instead of 5. He is slow, and the ring
  finds him after another blow. The best bot won 3 of 4. The foxglove hardly wins with the middling bot, but that was so before.
- The angler does worse with Plumb: 3 of 12, instead of 7. Twelve fights are few, so these numbers are rough.
- Bots hardly ever got Plumb onto his head, so whether that is worth trying isn't shown. Nobody has heard the sounds yet.

**Mended after looking:** The ring was thin in his hand; Plumb hid his name; Plumb slept on in the pan; the red air came late; his words lay over the pillar.

**For AGENTS.md:** film scenes don't come in by the door, so the hall of a lord stays open there. Whoever films one has to wall it up.
An idea for a lord who was beaten before: `src/sim/again.ts` counts, `src/draw/moments/lordSays.ts` says the line.

**Checks:** `npm run check` passes on the VM with `main` merged in, places and first evenings included. No castle bot got lost. The browser
tests weren't run here, and I didn't wait for GitHub, whose queue was long. The bots' fights were counted before that merge.
