# The Vespergilt, as the star of a film

Strips: [before](../shots/anim-vespergilt/before.jpg), [now](../shots/anim-vespergilt/now.jpg). `npm run film hunter-acts`.

**What it does now**

1. It has arms, legs, a mouth with one golden tooth and great wings of its own. Eyes lead, then head, body, arms, cloak.
2. As a bat it beats slow, heavy wings, and leaves a trail of leaf gold as wide as they are.
3. The change: the bat shuts like a purse, somebody looks out, it swells and kicks, and the vampire bursts out in a shower of gold.
4. Getting away, it pulls its cloak over its head, is a purse again, and a bat flies out.
5. Rush: on all fours like a cat, wings up like sails. They snap back, and it flies claws first, lands on its nose and skids.
6. Purse: it hugs itself, then stands over you as one open mouth of gold that snaps shut with teeth. Then it is too full, and hiccups.
7. Drop: up, head over heels, asleep like a bat, one eye open. It comes down like a dart and sticks in the floor, legs kicking.
8. Throw: the hat comes off its head, far back, a leg up, like a pitcher. Rain: it swells head down until the seam gives way.
9. The last sign is always 14 steps before a blow: ears clap flat, eyes flash, one coin rings out.
10. In between it rolls a coin, bites on it, pats its belly, looks round. When its purse bursts it crawls after its coins.

**Numbers** (before, now)

- Wind-ups in steps: rush 50, 58; turns 38, 50; purse 60, 66; bites 42, 50; drop 64, 70; throw 50, 60; rain 66, 72; change 54, 66.
- `player` bot, 162 fights: 13 won, 13 won; 2.48 hits, 2.40; 25.5 s, 27.4 s. It is left with 64% of its health, 60%.
  Having learned all it can, 90 fights: 1 won, 2 won; 2.8 hits both times.
- It stands 226 pixels tall, 273 (ears and all). The body that touches walls and hurts is as it was, so it fits every door.
- What can be struck of it follows the drawing now, in `src/sim/foes/vespergiltShapes.ts`: wings count too, and hurt nobody.
- Frame time with four in a room, without a graphics card: 4.0 ms, 4.1 ms (+2.5%, about as much as it varies by itself).
- Looked at in nine rounds: strips of all it does, five films in its rooms, and small and gray as on a far TV.

**What is not as asked**

- **The change of outline did not double.** From standing to the last sign it was 64 to 100% already, and is 65 to 100% now.
  What changed is the way there. While it only stands, 72% of its picture moves between two looks, and it was 31%.
- The bat is about 40% wider, more than a quarter, so that it is seen from afar. What flies through gaps is as small as it was.
- The rain still draws its red lines and circles on the floor. They belong to the coins, not to its body, so I left them.

**Also changed:** `reach` and `along` in `butlerflyRig.ts` are exported now, for its arms and legs. `figure.ts` is as it was.
