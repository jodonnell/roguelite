# What a player behind everything found, mended

All five findings were true, and two of them went further than the report said. All are mended, each with a test that failed before. Nobody has felt this: bots played, and I measured and looked at stills.
Nothing is given away before "Solutions". Pictures that give something away are linked only there.

**How I counted:** 960 parts of castles (8 families, 24 heirs each, all five parts), and bots that never look for anything.

**1. The hidden rooms come about as often as each other.** They are laid before the secrets now. The commonest was 296 of 655, and the rarest 42. Now it is 254 of 1249, and the rarest 122. So a part has 1.3 hidden ways where it had 0.7. Who finds everything in the first part has seen all seven by heir 5 to 8; before, it was 12 to 23, and two families never did. Small secrets: 5.58 a part, as before (5.56). The commonest also steps back: it comes only in its turn, or where nothing else fits.
One thing has shrunk: walled-up kitchens, from 520 to 313, as they want the same places. Where a family knows all hidden rooms, they come as before.

**2. What is done in the commonest hidden room pays by itself.** 10 gold for each of its parts, once, on top of what was there anyway.

**3. Nothing counts that was meant for a foe.** Before, bots that never looked had solved 14 of the 22 kinds of secrets, and some higher ones as well. Ten small mends: blows and landings in a fight no longer count for seven of them. The one that went off behind your back wants to be looked at first, and then it waits for what its answer says. Two more no longer take a jump past them for an answer. What bots still solve is listed under "Solutions": mostly by blows and jumps in peace, from bots that try things at random.

**4. All seven hidden rooms had lost their colors,** not only the one. The glass of the part lay over them, and its windows hung even under water. Now each has its own. I laid stills of all seven beside each other, before and after; nothing else was lost.

**5. The three halls that were always empty have a stretch where a secret can lie.** Three Minutes, Soft was empty 148 times of 192 and is now never. Heavier Than She Looks: 37 of 100 (77 before). The Quarrel of the Chimneys: 27 of 123 (half before). Their fights have the same foes, gaps and heights; some jars and two ledges moved. ![Three Minutes, Soft](../shots/secret-mends/three-minutes.jpg)
Any other room that has none in most castles? Only Always Noon, 14 of 26: its trap fills it, and a secret in there would be unkind. Then come The Run-On Sentence (9 of 19) and The Pig That Was Saved Up (38 of 82).

**What others share, and I changed:** the order in `src/sim/run.ts`, `src/sim/secrets/lay.ts`, `src/draw/glass/castle.ts` (`planOf`, `moodOf`), and the sand of Three Minutes, Soft.

**For AGENTS.md:** under "A room": "What needs the most room is laid first, or it is never there." and "A room of the kind `hidden` has its own mood in every part, and no window of the part." Under "Tests": "A secret counts only what is done in peace (`isPeaceful`), and a test plays a fight beside it."

**Left:** the two longest mysteries and the sounds weren't looked at. The bell, see below. Play in the later parts: bots had four times the health there, to see more.

## Solutions

- ![All seven](../shots/secret-mends/solution-all-seven.jpg) ![The night sky, before and after](../shots/secret-mends/solution-sky.jpg)
- **How often now:** Small House 254, Thirteenth Hour 210, The Deposit 205, Take One Leave One 173, The Wrong Side of the Gallery 150, Do Not Wake 135, Above It All 122. In the Small House, each room of the model that is struck drops 10 gold.
- **The pot with feet** wants half a second of somebody near it in peace. Then that one has to step back and do nothing at all, in its sight: no key held. **The jar of the shadow** forgets blows from a fight, and all others after 4 seconds. It takes three now, not two.
- **Count nothing in a fight now:** jar, pots of the telling window, panes in turn, pinwheels, stopped clock, crooked picture, loose slab. **The height marks** want one to stand at the post first, **the far roof** a jump straight up.
- **Solved by bots that never look, of those seen**, before (61 castles) and after (40): pot with feet 11 of 11, now 2 of 8; jar 9 of 12, now 2 of 8; pinwheels 7 of 16, now 2 of 10; telling window 4 of 11, now 1 of 6; height marks 6 of 11, now none of 7; far roof 5 of 8, now none; hat stand 9 of 14, now 5 of 10; foe's bell 5 of 13, now 4 of 8; moth shelf 3 of 11, now 4 of 8; front row 2 of 14, now 1 of 6. Small numbers: read them as "far less", "a bit" or "the same".
- **Left as they are:** the foe's bell rings only in a fight, by a foe thrown against it, so chance can do it. The hat stand and the front row answer each move at once, so one sees what one does. The moth shelf is stood on by whoever lands there, which is its answer.
