# A player looks behind everything

The secrets are good, but the castle deals them badly: of the seven hidden rooms one is there all the time and the others hardly ever. Nobody has felt this: bots played, and I looked at stills and measured.
Nothing is given away before "Solutions". Pictures that give something away are linked only there, as A to D.

**How I looked:** 14 families of bots with 5 heirs each (70 heirs, nearly all in the first part), that never look for anything. Stills of 41 secrets, staged and without foes, and eight everyday moves tried on each kind, 3 to 126 times. 300 parts of castles counted for what lies where. My scripts aren't in the branch; the seeds are plain counts from 1, so `startRun` gives the same kind of numbers again.

**1. Of seven hidden rooms, one comes half of the time.** In 960 parts of castles (8 families, 24 heirs each, all five parts) it was 337 of 644; five others came 26 to 33 times each. Somebody who finds everything, but stays in the first part, has seen all seven only by heir 12 to 23, and 2 of 8 families never did in 24. Picture A.
Why it matters: you wished for varied hidden rooms. They are built, and you meet the same one. The small secrets are laid first and take the large places; only the room with the smallest way in still fits.
Smallest mend: in `src/sim/run.ts`, call `placeHidden` before `placeSecrets`. I tried it in a copy: the five come 128 to 149 times each, all seven are seen by heir 5 to 10, and no fewer small secrets are laid (9.8 a part, 9.5 before). Hidden ways go from 1.6 to 2.3 a part. Its tests weren't run.

**2. That commonest room gives this heir nothing.** In 60 castles, what one can do there freed exactly the gold that was there to be had anyway: 130, 74 and 82 in the first three parts, with and without it. Picture B. A later heir may get something, and that is all.
Why it matters: a secret found should beat a chest (about 41 to 57 gold). Smallest mend: what is done there pays double.

**3. One secret solves itself behind your back.** With bots that never looked it was answered in 14 of 16 castles, mostly 3 to 5 seconds after the fight, and 8 times out of sight. Its page then comes up over a hero who has done nothing. Picture C. A second one counts blows from the fight before: 9 of the 10 that were seen after a fight broke by accident.
Why it matters: "what was that?" instead of "I found it". Smallest mend: the first begins only once the hero has been near it; the second forgets blows that fell in a fight.

**4. One hidden room has lost what made it beautiful.** In 7 of 7 castles, in four parts, a window of the house hangs where none can be, and the colors are those of the room before it. `docs/shots/hidden/` shows it as it was meant. Picture D. To see it: first part, `seedRandom(5)`, a family that knows the six others.
Why it matters: it is the rarest kind of reward, a place to look at. Smallest mend: a room with `isOutside` keeps its own mood and gets no window of the part (`planOf` and `moodOf` in `src/draw/glass/castle.ts`).

**5. The same rooms are always empty.** Two of about eight rooms in a part have no secret, and mostly the same: Three Minutes, Soft had none in 58 of 72 castles, Heavier Than She Looks in 22 of 30, The Quarrel of the Chimneys in 21 of 41. The Toothy Passage had one in all 56. ![Three Minutes, Soft: nothing to find](../shots/play-secrets/nothing-here.jpg)
Why it matters: one learns where not to look. In the last two no place is wide enough for a middling secret. Smallest mend: clear one even stretch of five cells in each, with five free above it.

**The best moment:** to drop out of a dark room and stand before somebody enormous who looks at you over their spectacles. It came in 33 of 960 parts.
**Left:** the sounds, the high parts as bots play them, and the two longest mysteries. **For AGENTS.md:** "What needs the most room is laid first, or it is never there."

## Solutions

- **A** [how often](../shots/play-secrets/solution-how-often.jpg): the Small House is the common one, the Thirteenth Hour came 154 times. Rare: Above It All, The Deposit, Take One Leave One, Do Not Wake, The Wrong Side of the Gallery.
- **B** [the Small House](../shots/play-secrets/solution-commonest.jpg): striking a room of the model breaks the jars there, which one would break anyway. So let those jars hold double.
- **C** [the shy pot](../shots/play-secrets/solution-by-itself.jpg): it walks home as soon as nobody is near. The other is the shadow of a jar. **D** [Above It All](../shots/play-secrets/solution-sky.jpg): a cellar window in the night sky.
- **Found by accident** (solved of seen after a fight, 70 heirs): pinwheels 9 of 11 laid, telling window 6 of 9, hat stand 4 of 6, front row 5 of 10, foe's bell 5 of 13.
- **Never solved by accident:** soot (seen by 24), table for two (14), postman (16), polite knight (11), cup (7). None of my eight moves opens soot, stray page, cat, foe's bell, lamps in turn or the delivery note; most answer a blow with a sound or a wobble.
