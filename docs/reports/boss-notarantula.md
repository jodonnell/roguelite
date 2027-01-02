# The Notarantula, fought anew

## The fight, as a player lives through it

1. A spider in a wig sleeps over her papers. She looks up: "A client! At last!"
2. She lets down a page between us: a bath, and a seal with my face. A bath creaks over my head. I strike at her, hit the page, and it turns over.
3. The bath comes down on her. "A bath! It nearly fits!" She hugs it, sees nothing else, and I hit her as I like.
4. She rears up on her hind legs, both pens high, and stabs. I step back, or get behind her.
5. After a row of these she hangs there panting, right next to me. With each blow her wig slips, until it is over her eyes.
6. A third is gone. Now she keeps the page behind her back: I run through under her legs to get at it.
7. She pulls herself up on her thread, hangs over me, and comes down on her own seal. If a bath still lies there, I lure her into that.
8. The last third: she signs, three stabs and a stride after each. Stepping back is no good any more, I have to get past her.
9. "Everything for you!" One great page at the far side, with all of it: bath, carpet and cat. I run, I hit it.
10. **The bath lands on her head, the carpet around her shoulders, and the cat on top. I gave her everything, and she was happy.** That is what I tell a friend.

**Would I fight it again?** Yes: for the page with everything, which one only just gets to.
The rule is one sentence: _hit the page, and she gets it herself._ The first page hangs where one strikes anyway, so nobody has to be told.

## Before, and now: the `player` bot, all nine heroes, 81 fights each

![Before: three pages in a row, and she only reads](../shots/boss-notarantula/before.jpg)
![Now: the page, the bath, the stab, the stamp, everything, and she has it](../shots/boss-notarantula/now.jpg)

| In one fight                             | Before           | Now                      |
| ---------------------------------------- | ---------------- | ------------------------ |
| Seconds (quickest, slowest hero)         | 57 (24, 90)      | 55 (28, 95)              |
| Lives lost; fights won                   | 0.9; 63%         | 0.7; 74%                 |
| Blows count in full; longest without one | always; 7.0 s    | always; 6.5 s            |
| What she does                            | 5 things, read   | 4 read, and 3 by herself |
| The most that one attack takes up        | bath, 34%        | bath, 22%                |

**Thrown out:** the silver, the tea, three pages at a time, pages tied together, the arrows on the floor, and the hidden rule that only one page a round could be turned.
Health is 2060 (2110 before), a hit takes 28 (34 before). Every wind-up is 0.8 s or longer, and a test holds that.
**Nothing stays on the floor that hurts.** A bath that lies there does no harm, and is only good for the hero. Her seal in the wax is gone after half a second.

## Weak

- **Shorter than the 75 seconds of a last fight.** The bellguard needs 95 already, so more health would push him over 100. Foxglove (28 s), magpie (35) and war horse (39) are quick.
- **Hands that only strike win 35%** by `judge` with the gear of the Debug page (26% before): angler, doorward and war horse. The shared test, with less gear, passes unchanged.
- The beekeeper wins less often (67%, 100% before), the grandmother still seldom (22%).
- Only bots have played this, and nobody has heard the new sounds: the stab, the signing, the stamp, the wig. No browser test was run.
- In `reach.test.ts` her pens stuck out further than she could be hit: she can now be hit there too.

**See it:** `npm run film notarantula-meets notarantula-stamps notarantula-signs notarantula-all`.
