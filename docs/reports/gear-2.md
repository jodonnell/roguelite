# Gear 2

Two new sets, so there are eight now, with 32 pieces. Pictures: `docs/shots/gear-2/` (`gear-2.mp4` shows both in a fight).

| Set | For | Two pieces | Four pieces |
| --- | --- | --- | --- |
| Skittle Alley | crowds | Enemies you hit fly into others. | Dash into enemies: you are the ball. |
| Kite Weather | staying in the air | Hold jump: glide. In air: +40% damage. | Hit in the air, then jump again. |

- **Skittle Alley:** a foe that is hit flies into the next one behind it, that one into the one after it, and both are hurt. From three on
  it is a "strike!". One that falls leaves a skittle, which flies on instead. A foe with nobody behind it is thrown no farther than ever.
  As a ball the hero hits all in the way, and bounces back from bosses and from raised shields. After a hit nothing hurts it for a moment.
- **Kite Weather:** a kite on a string flies behind the hero. It shines while there is one more jump in it.
- **Pieces:** Kingpin Hat, Three-Holed Mitten, Borrowed Slippers, Score Slate; Windsock Cap, Kite Jacket, Tiptoe Shoes, Spool of String.
- **The wardrobe** has narrower columns, with the signs of the sets on top.

## How to see it

- `npm run film skittles`, `npm run film kite`, and `npm run film rebound` for the ball against a boss. All nine heroes were looked at in both.
- In the game: `/?debug&seed=5`, then `game.screen.run.gear.worn = { head: { piece: "windsockCap", tier: 2 }, body: { piece: "kiteJacket",
  tier: 2 }, feet: { piece: "tiptoeShoes", tier: 2 }, keepsake: { piece: "spoolOfString", tier: 2 } }`. That shows what the set does. The
  glide and what the pieces add come only by putting them on.
## What I mended after looking

The kite was too small. The ball was not painted yet when it first rolled. The hero leaned out of the ball. The grandmother
dashes backwards, and her ball threw foes the wrong way. The ball sank into the floor.

## What is weak

- **No balance run was made.** `npm run balance gear` knows both sets now. Numbers to turn: `KNOCK_PART` and `BALL_PART` in
  `powers/skittleAlley.ts`, `HARDER` in `powers/kiteWeather.ts`. The bots know nothing of either set.
- Nobody has played it with their hands, or listened to its sounds.
- Against a boss alone, two pieces of the Skittle Alley do nothing. Four give the ball. The foxglove glides anyway.
- With eight sets instead of six, a whole one is found a little less often: `OF_A_SET` in `draws.ts`. I left it alone.

## For AGENTS.md

Add: "**A set of gear:** `src/sim/gear/sets/` (pieces), `src/sim/gear/powers/` (what it does), `src/draw/gear/sets/` (glass), a color in
`src/draw/gear/colors.ts`, what is seen around the hero in `src/draw/gear/auras/`, its sounds in `src/sound/gear.ts`."
