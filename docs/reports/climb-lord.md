# The Tallboyar, a lord that one climbs

A chest of drawers on a chest of drawers, which the family has added to for three hundred years. He wears what was put into him, and each
drawer of him is a face. His hall is one screen wide and three high, and he fills it. **Strike out a lock, and climb what springs open.**

**To meet him:** he is the second lord of Under the Roof. Once the Eiderdowager has been beaten, the seed of the castle decides between them.
**What he does.** He shuts the drawer that one stands on, sweeps a sleeve along the row, leans over and snaps back, and drops mothballs. Each has an
answer that hurts him: plunge on the drawer as it rattles, strike the cuff, strike at the locks as he hangs over, strike a mothball back. Whoever
falls comes down two steps and not ten. A storey that is won stays open, and throws one up to the next. At the top there are two eyes and a nose.

**What came with him**

- A part may have more than one lord (taken over from claude/runaway-lord). Great door, name, chronicle, almanac, memory and way on are his own or work for both.
- What is on a lord can be stood on, and carries whoever stands there: `tallboyarBody.ts` says where, `furniture/tallboy.ts` is the ledges.
- Bots climb him by ways of their own (`test/bot/climbing.ts`): `npm run judge topDrawer`.
- Soup of The Second Helping now comes in on the screen of the hero. In a hall of three screens it never arrived.

**Judged** by decent bots, nine fights for each hero: 44 seconds, 60% won, 0.9 of a life lost. His locks are shut for 4.4 s at the longest in a usual
fight, but 6.7 s for the grandmother. Each hero wins: the witch 33%, beekeeper and grandmother 44%, the others 56 to 89%. The Eiderdowager
takes 52 s, and 30% win. Nobody won from afar in nine fights of three minutes. His frames are as quick as hers.

**The five weakest things, all mended:** hammering at a lock also answered his sleeve; whoever stayed below was left in peace; his lean was hardly seen;
two storeys looked the same; and he just opened at the end, where now the lost socks find each other. Then the boss designer reviewed him, see
`docs/design/climb-lord.md`: nothing spoils the throw any more, the next lock is in front of any sleeve, and what is thrown into his cuff answers
him as well, which took the witch from 11% to 33%.

**To join with claude/runaway-lord:** five files clash, and both sides stay, but for `send` in `secondHelping.ts`: take its columns from there, and my row (`top`).

**What I am not sure of**

- He is kinder than the Eiderdowager. With a sixth more health 51% won, but witch and grandmother only one in nine. So I left it.
- The bots go 8 s without a blow once in a fight, mostly on the way up after a fall. His cuff can be struck meanwhile, his locks can't.
- I only saw him played by bots. Whether his drawers are felt as ground by a hand on the keys is for you to say.

**For AGENTS.md** (I changed nothing there)

- "A room": a part may have `others`, lords that come once the first is beaten. Each needs a great door, a voice, a name for each attack
  (`src/sim/revenge/attacks.ts`) and a line in `test/sim/revenge/opening.test.ts`.
- "A foe": one as large as its hall is drawn by a piece of furniture, and its own figure is only for the almanac. See `tallboyar`.
