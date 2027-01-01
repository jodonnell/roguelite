# What would make it more fun

**The game is the most fun** in a fight, and when the hunter comes while the purse is full. **It is the least fun** right after a fall,
when the gold is gone and the next castle knows nothing of who fell, and on the way back through rooms that are won. The first three ideas
can be played. They are rough, and each has a save of its own and leaves yours alone.

## The ten, best first

**1. The Lucky One** (middle, built: `/?debug&fun=lucky`)

![A Candleback with grandmother's white hair on, as it sees the hero](../shots/fun/lucky.jpg)

Whoever felled your last heir runs about in the next castle, with that heir's hat on and half of the lost gold. It sees you, gasps
"YOU?! But I...", and runs, losing coins, through up to three doors. Then it is out of breath and has to fight.

- _Why here:_ a fall gives the next heir something to do at once. For once, you are the one who hunts.
- _To play:_ look in the first halls for a Candleback with white hair. Only an heir that an ordinary foe felled leaves one.
- _What I felt:_ the gasp is funny, and the trail of coins pulls one along. One heir met it four times in two minutes before it was
  cornered. Two others lost it, and then it just fades out of the run. [Clip](../shots/fun/lucky.mp4)
- _Risk:_ it flies over gaps, which looks odd on feet. It needs a better trail. A kind that is no fun to chase needs its own way.

**2. The teapot that tells** (middle, built: `/?debug&fun=teapot`)

![The hero with a steaming teapot over its head, and foes that come](../shots/fun/teapot.jpg)

A teapot worth 400 gold, if you get it home. As long as you carry it, it whistles: foes come, and the hunter too. A hit knocks it out
of your hands. Then it is silent, and you may leave it there.

- _Why here:_ it is the hunter's bargain, but chosen with open eyes, and it makes the dull way back the best part.
- _To play:_ it stands in a hall, mostly two rooms or more from a basket. Up takes it. Get into a basket, or beat the lord.
- _What I felt:_ the most tension of the three. One heir carried it for a minute with 1 health left, and came home with 815 gold.
  The other three that had it fell. At first it called so many foes that it was a slog, so now they come only into quiet rooms.
- _Risk:_ it may be too hard for weak heirs, and the whistle could get on one's nerves. [Clip](../shots/fun/teapot.mp4)

**3. A handful for the bat** (small, built: `/?debug&fun=bait`)

![The hunter counts a heap of coins while the hero hits it](../shots/fun/bait.jpg)

Hold down, and some of your gold falls. The hunter can't leave it there: it has to count it, aloud. Run, or hit it, and it loses count.
"...where was I?" "One. Two. No. One." "Do you MIND?" Then it throws the gold at you, and is angry.

- _Why here:_ it lets you answer the hunter with the very thing that it wants.
- _To play:_ gather gold and stay out of the first room. It comes in under a minute. Hold down for half a second on the ground.
- _What I felt:_ the funniest. It works less well each time, and the third time it felled the hero and kept 431 gold.
- _Risk:_ the hunter may become a joke. So it must stay dear: I would have it keep some of the gold always. [Clip](../shots/fun/bait.mp4)

**4. Send out who came home** (middle). An heir that came home lives, and is offered again with its name, its quirk and its tales. If it falls
now, it is for good. You fear for somebody you know. _Risk:_ people play only their favorite.

**5. Hang on** (small). In the basket, stay for one more ring than you need, and somebody at home adds gold. Foes come meanwhile. One
more? _Risk:_ it must stop paying soon, or everybody always waits.

**6. Won rooms are quick** (small). Where the color is back, the hero runs much faster. About a tenth of the bots' time went into
rooms seen before. _Risk:_ jumps feel different at another speed, so only running on the ground.

**7. The lord remembers** (small). If a lord felled your last heir, it greets the next one with that, and opens with the very blow that did it.
You know what comes, and that first dodge is sweet revenge. _Risk:_ hardly any.

**8. The lord knows your quirk** (middle). Each lord has one answer to a few quirks, in a word and a deed. It makes the heir you chose matter
in the biggest fight. _Risk:_ many pairs to write, so begin with one for each lord.

**9. Hide from the hunter** (small). In a secret room it can't smell you. It sits down before the way in, and hums. Go out now, or wait? Secrets
become useful in a second way. _Risk:_ waiting must cost something, or it is a safe place.

**10. A lord that runs away** (big). A chase through several rooms instead of a hall, with blows in passing. `boss-design.md` names this as a kind that
is missing. _Risk:_ the most work of all. See first whether the chase of the Lucky One is liked.

## What I would not add

- **A way to send the gold home ahead,** or a bank. Then a full purse is no worry any more, and the hunter has nothing to eat.
- **More loot in a run.** You said that what is common is boring and that swapping weapons felt weird.
- **Bets at a lord's door,** such as "win unhurt for double gold". Good players always take it, and others never do: that is no choice.

## If only one

**The Lucky One.** It mends the least fun moment, it is a story by itself ("the cake that killed grandmother wore her hair"), and it is there again
after each such fall, with another foe and another hat. The teapot is next.

## How I know

**No person has played these.** Bots played three families of seven heirs, and I read their runs minute by minute. Then bots and a script of mine
played the three ideas, in the real page too. The script had more health than an heir has, and the bots were handed the teapot and didn't make
for a basket. So "felt" is what I saw in few runs, not what hands feel: that is yours to say.

About thirty ideas became ten. What helped to choose, read only in excerpts, as this computer can't open the pages themselves: Sid Meier (GDC 2012), a good
choice depends on the moment; Greg Costikyan, _Uncertainty in Games_, what one can foresee isn't fun; Derek Yu on hard choices and regret in _Spelunky_;
Michael de Plater on foes with a history; Nicole Lazzaro, _Four Keys to Fun_, on triumph after a struggle.

The code is in `src/sim/fun/` and `src/draw/fun.ts`. To be rid of all of it, revert the commits of `claude/fun`.
