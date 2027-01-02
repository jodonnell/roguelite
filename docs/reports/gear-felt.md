# Gear that is felt

I checked all 32 pieces: is it felt within a minute, said in one sentence, does it change how one plays, is it seen on the hero?
14 failed: they gave health and a few percent. Each now does one thing of its own, for all nine heroes. The other 18 keep their
numbers. None was added or taken out, and no price changed.
![All 32 on a hero, in silver, each with its sentence](../shots/gear-felt/pieces.jpg)

| Piece | Before | Now, in lead and in starlight |
| --- | --- | --- |
| Envelope Hat, Spool of String | health, a little speed or damage | 1 more dash in a row, 1 more jump in the air; 2 from amethyst on |
| Borrowed Slippers | weaker Puddle Skippers | dash again 17% to 51% sooner, and dashes hurt |
| Windsock Cap | the same as the Envelope Hat | each jump hits what is around your feet, 0.6 to 1.8 of a blow |
| Bell Bonnet, Kingpin Hat | health, damage or knockback | your first hit on an enemy stuns it, 1 to 3 seconds; when one dies, those near it are stunned, 0.6 to 1.9 |
| Quoit Cuff | damage | every swing throws a ring through all, 0.2 to 0.6 of a blow |
| Burnt Mitten | damage | who you hit burns on for 3 seconds, 0.8 to 2.6 blows in all |
| Score Slate | health, damage | the first hit after a dash does 96% to 292% more; chalk behind the hero shows it is ready |
| Paper Crown, Snuffer Hat | health, damage | 12% to 37% of hits do double damage; after a hit you are safe 60% to 183% longer |
| Moth-Eaten Coat | fireflies only one hero had | 1 to 3 moths a room, each takes a hit for you |
| Jar of Dusk | a little health, for eight of nine heroes | a firefly flies out as you swing and hits several |
| Barker's Waistcoat | health, gold | the same, and coins fly to you from afar |

![Eight of them, before and now](../shots/gear-felt/before-now.jpg)
- **Said:** each piece has one sentence of ten words at most, first on its card in the wardrobe and on the plate as its blueprint is
  found. ![The wardrobe, before and now](../shots/gear-felt/wardrobe.jpg)
- **Seen:** flames on who burns, pale and still who is stunned, chalk for the hit after a dash, a ring that flies, a gust at the feet; each
  has a sound. To see one: `npm run film piece-burntMitten`, or any other piece.
## Measured
The `player` bot without feathers, in four rooms, 216 fights a row, in lead. Rooms cleared and health lost; with nothing on: 88%, 16.3.
- Before, two pairs of pieces played exactly alike: both hats of speed, and Quoit Cuff and Burnt Mitten. Health lost was 13.5 to 17.2.
- Now: Moth-Eaten Coat 100%, 7.2 (was 96%, 17.2). Jar of Dusk 97%, 10.4, in 7.5 seconds (90%, 15.9, 9.3). Bell Bonnet 98%, 12.7
  (96%, 16.0). Kingpin Hat 95%, 14.5 (94%, 17.2). Score Slate 95%, 14.2 (95%, 16.6). Paper Crown 97%, 14.7 (96%, 16.8).
- The others changed by less than chance, 3 points or so: 90 to 96%, 13.7 to 17.1. None got clearly weaker, and all beat nothing.
- In each minute of fighting: 21 stuns (Bell Bonnet), 25 fifth hits, 31 gusts, 11 double hits. The Snuffer Hat is felt 4 times.
## What is weak
- **No hat is seen on the hero,** only what it does. `src/draw/gear/seen.ts` never shows the head: an earlier decision about the art.
- The Moth-Eaten Coat is now the strongest in lead, maybe too strong. Turn `might / 2.7` in `lamplighter.ts`.
- Hinged Waistcoat, Rope-Puller's Girdle, Stamp Glove and Three-Holed Mitten are still mostly more health or damage. They are honest
  and worth it, but the next ones to mend. Against a boss the Bell Bonnet and the Kingpin Hat give only health.
- Bots don't dash or jump more for what they wear. Nobody has played with these or heard the sounds.
