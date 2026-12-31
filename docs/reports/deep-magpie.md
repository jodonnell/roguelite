# The magpie, played to the bottom

Pictures and a clip (`magpie.mp4`) are in `docs/shots/deep-magpie/`.

**Only this hero** beats a boss with what it took from it. Its choice in each fight: whom to rob first, as what it takes is its weapon.

## Three weak things, mended

1. **Nobody saw what V would do.** Now what the next press would take peeps out over its owner, between two halves of a beak.
2. **It robbed when one wanted to throw.** With down held on the floor, V throws, however near somebody is.
3. **One hit, and all loot was gone.** Now it is knocked out, lies there for under three seconds, flickers and breaks. Run back for it, or don't.

Health, blows and movement are as they were. Against the bosses the bots do as well as before (-42% and -11% ahead, before and after,
for 2000 and 10000 gold). In whole castles they got a little further, but 14 runs a row are too few to tell, and they may find the new finds.

## Three finds that only the magpie is offered

- **The Borrowed Face.** After a theft it wears a mask, and nobody attacks until it strikes, throws, is hurt or 5.5 seconds are over.
  All run to where it was done and turn their backs. One can rob the whole room like that. Shots that fly already, and traps, still hurt.
  With a boss it lasts 2.5 seconds.
- **The Upturned Pocket.** V throws all of the loot at once, as a fan. One hoards, and then empties it. It comes full.
- **The Other End of the String.** Whoever the loot hits, the magpie lands behind, with the knives going deep. With a wall there, before.

Two pairs are told on the cards: pocket and string (behind each in turn), face and pocket (rob in peace, throw it all back).

## How to see it

`/?debug&seed=5`, set out as the magpie, and in the console: `game.screen.run.finds.has.push("borrowedFace")`, or `"upturnedPocket"`,
`"otherEnd"`. Or `npm run sheets scenes borrowedFace`.

## What is weak

- I looked at staged fights frame by frame and at the cards in the real game. **I didn't play whole parts by hand**; the bots did.
- The bots don't know the finds or the throw with down, so nothing measures how strong the finds are. The face may be too good.
- There are 24 finds, so one of its own turns up in about one bundle of three. Perhaps one card in the first bundle should always be own.
- With pocket and string together the thief jumps up to three times at once. It is wild, and may be hard to follow.
- The sounds are made and wired up, but nobody has listened to them.
- No new gesture: there was no time left for it.

## Shared files, for whoever joins the branches

`hero` in `Find` (`find.ts`) and one line in `canTurnUp` (`spellbook.ts`) keep a find for one hero. Other heroes' jobs may have made the
same under another name: keep one. `spellbook.test.ts` leaves such finds out, and `scripts/sheets/scenes.ts` shows them with their hero.

## For AGENTS.md

- **A find for one hero** has `hero: "magpie"`. It does nothing for others, and its test plays that hero.
