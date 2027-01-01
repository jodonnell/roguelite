# The Notarantula, a lord who reads out what you get

The notary of the family, a spider: her legs are pens, she is made of sealing wax, and she needs four pairs of spectacles. She has read out every will for
three hundred years, and nobody ever left her anything. She is the second lord of "Where It Is Written": once the Stenotaph is beaten, the seed says which
of the two waits. Why she is as she is: `docs/design/lord-5.md`. Pictures and a clip: `docs/shots/lord-5/`.

**How it plays.** She hangs up pages. Each has a picture of what comes, and a seal with the face of who gets it. **Turn a page over, and she gets it
instead**, and is so touched that she forgets to fight. Only one page of each round: then the wax is dry. So one chooses. The bath costs her most, the cat on
her lap holds her longest, and her tea is a cake for whoever takes it, but else she reads faster. A bath that lies there and a carpet that rolls by can be struck back. Later there are three pages, and then
two are tied together. At the end she gets a free leaf on the family tree behind her.

**Measured** with decent bots, 27 fights, three for each hero: 40 seconds by `npm run judge` (parts of 10, 14 and 16), 78% won, and each hero won
at least one. The judge leaves out the short freeze at each hit: on a clock it is about 1.4 times as long, so some 55 seconds (worked out from 18 fights timed
when she had more health, and not timed again; the Stenotaph took about 125). She can be hit 96% of the time. Staying away: 68 seconds, 30% won.

**The five weakest things, mended** (the second only in part)

1. What she was left hurt her only a third of what it should, so choosing was hardly worth it. A test found it.
2. Whoever stayed away won too often. She now asks them to come closer, and from there little gets through to her. That still wins 30%, mostly for the two below.
3. The bath followed for too long for the slowest, and splashed too wide. Now it makes up its mind sooner.
4. Her feather hid her face as she read, and what she said had holes, as our letters have no full stop.
5. Her end was anyone's end. Now she is on the family tree.

**What I am not sure of**

- **Nobody has felt this.** Only bots have played it, and I have heard none of it, only measured how loud and long it is.
- **Not all aims are met for each hero.** By the judge, the Warhorse (27), Doorward (30) and Angler (32) are quicker than 35 seconds. She is never out of reach for 3 seconds,
  but the longest time in which little got done was over 3 for the Angler (4.2), Grandmother (3.7), Bellguard (3.5) and Miller (3.4).
- The Warhorse wins from afar too (3 of 3), as the charge carries them in. So does the Doorward (2 of 3). The Bellguard won only 1 of 3 up close. Three fights for each hero say little: these swing a lot.
- She has the music of the Bridegone and Huffkin ("heels"): one says something, and another repeats it. She has no second ideas for a later fight, as some lords have.
- `npm run film` turns the clock of a run back to step 60, so a bot that played before stands about blindly for a while. Mine ask it not to (`isFirst`); others may suffer.

**Changed in what others share** (in the same commits as the lord, not in ones of their own): a line in the lists of foes, rooms, furniture, shots, sounds, doors, windows and texts; `others` of part 5 in `parts.ts`;
`will` in `foe.ts`; "wax" in `madeOf.ts`; and in `test/bot/` a few lines that let bots read her pages (`notary.ts`).

**For AGENTS.md** (I changed nothing there)

- "A foe": "What is said over a foe (`antics.ts`) can have letters, `!` and `?`, but no full stop, comma or apostrophe."
- "A lord": "Its window is a line in `BOSS_WINDOWS` in `src/draw/glass/castle.ts`. `npm run film notarantula-door` shows how to film a door of a second lord."
