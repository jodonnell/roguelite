# Music for bosses

All ten bosses are fought to one of two new pieces now, each boss in a color of its own. The four pieces they had are gone.
**I can't hear any of it.** I measured it. Whether it is beautiful needs your ears. The files are only turned up, for a phone:

- [undertow.mp3](../music/undertow.mp3): restless. All three parts of a fight, and then it is won (2:31)
- [pendulum.mp3](../music/pendulum.mp3): heavy. The same (2:31)
- [colors.mp3](../music/colors.mp3): the first 15 seconds with each boss: Tollcrab, Butlerfly, duet, Insomniarch, Eiderdowager, Tallboyar,
  Hundredwight, Bridegone, Stenotaph, Notarantula

| Pendulum     | Its color                                    | Undertow    | Its color                                 |
| ------------ | -------------------------------------------- | ----------- | ----------------------------------------- |
| Tollcrab     | A cello, and much echo                       | Butlerfly   | A viola, short bows, a little faster      |
| Eiderdowager | A viola, soft bows                           | The duet    | A cello, and a violin an octave above     |
| Tallboyar    | A cello, and a violin an octave above        | Insomniarch | A lone violin, slow, in a wide empty room |
| Hundredwight | All celli, and slower                        | Bridegone   | A violin, and the fastest                 |
| Stenotaph    | A viola, short dry bows, a violin that ticks | Notarantula | A viola, a violin scratching far above    |

- **Of the same family:** strings alone, in G minor, slow. Both tunes and the chords are new, written for this.
- **The pulse:** in Undertow low bows come in waves of two bars. In Pendulum it is a long push and a short one, there and back.
- **It grows:** first one player over the low strings. With the first crack violins take up the tune and the one speaks against it, with twice as
  many bows. With the second comes the crest, within half a minute. From softest to loudest part it is about 5 dB.
- **It ends:** won, the tune comes back, and ends in major for the first time. Fallen, the pulse slows down and stops on a question.
- **The next try** against the same boss has somebody else play the tune, as you hear the start most often.

## Measured

- **Your bot dies early:** nine fights each with `player` had 11 to 50 seconds of the first part, and never saw the third. So the tune comes within two seconds.
- **Warnings are heard:** the music drowns none of 104, in a fight with each boss, before and now, and also if its loudest part plays all the
  time. They stand out by 17 dB (median of the ten), 16 over the loudest part. It was 21, as the music itself is heard 59 to 72% of the time, not 42 to 59%.
- **The pulse was 14 dB below the tune** in my first version of Undertow. It is 5 to 8 dB below now, and even with the tune in Pendulum.
- **Work for the computer:** 12% of one core of this VM in the last part. It was 12 to 21%.
- `npm run loud` measures what is seen, not heard. I used `node scripts/sounds/fights.mjs`, which is made for this.

## Found on the way, and mended

**A violin could howl:** played very high and loud, the string fed itself, in 6 of 50 tries at the crest. In 150 tries since then, never. It is one line in
`strings/bowed.ts`, with a test. Other pieces with very high notes could have had it as well.

## What is weak

- Tollcrab was fought to the crest of "wider", one of your three long pieces, at the very end. That crest is heard nowhere now. The room before a boss would suit it.
- Some single notes ring louder than those next to them, as all strings of the game do, and it differs each time the game is started.
- Who is stuck in one part for more than a minute and a half hears two thirds of it again.
- To turn: how loud each part is, in the last lines of `music/lords/undertow.ts` and `pendulum.ts`. A boss changes its color, or the piece, in
  `music/lords/index.ts`. `npm run sounds tales undertow pendulum colors` makes the files anew.
