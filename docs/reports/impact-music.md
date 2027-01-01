# From one piece of music to the next
**Nobody has listened to any of this, and nobody has felt it.** Bots played twelve runs, two hours and a quarter in all, and I measured them.
To listen, open `docs/sounds/impact-music/index.html`: six moments, each before and after.

| In the same twelve runs                                   | Before   | Now      |
| --------------------------------------------------------- | -------- | -------- |
| The next piece begins while the last one still fades      | 79 of 85 | 1 of 120 |
| Notes cut off in half a second or less                    | 28       | 0        |
| The new piece rubs by a half tone against the echo        | 51       | 4        |
| A piece at its highest before the door of a lord is opened | 0 of 32  | 31 of 32 |
## What I changed
- **From one piece to another:** it fades for 2 seconds, the hall rings out, and only then the next begins. The low pushes of a fight and the
  strings of the hunter go on meanwhile, and are now equally loud whichever piece is above them.
- **The late rise:** a run came to the door of a lord after 1 to 5 minutes, and never to a rise: the game went around each on purpose. Now it
  comes once in each part, in the last room before its lord. Bots stayed there for 22 to 106 seconds, and it is highest after 20 to 35.
- **The door of a lord:** the music falls silent as it opens, and the fight begins with the first thing that the lord does, 3 to 5 seconds later.
- **A lord falls:** a breath of silence, its short end, and then nothing until one leaves the hall. Before, the next part was heard at once.
  Tollcrab and all who share his piece had no end at all, and were cut off. They have two now, for a win and for a fall. I wrote those notes.
- **The hunter:** its sigh comes to rest on the chord that is there by then, and not on the one before. All else of it is as it was.
- **Home by the basket:** its bell rings by itself, and the cello begins as it goes up.
- **Warnings:** in four of these last rooms, none of 39 is drowned by the music.
## What I trust least
1. The rise is 6 to 10 dB above what one is used to from that piece. With a hall full of foes it may be too much.
2. Silence in the hall of a fallen lord lasts as long as one stays. Whoever looks around there for a minute may miss the music.
3. In the first part, the piece of the deeper half is often heard for only ten seconds before the last room, and there are two changes in a row.
4. The two seconds before the short end: perhaps a win should be answered sooner (`END_SECONDS`, `RINGS_SECONDS` in `conductor.ts`).
## Left to do
- The highest place of Tollcrab's piece is only for the last lord of all, so hardly anybody hears it.
- The changes between title, pages and castle use the same fade. I rendered none of them.
- **For claude/impact-sound:** swings and knacks drowned the Dingle's warning in the one room that had it. Please leave `MUSIC_LEVEL` as it is
  until somebody has listened to the rise, which louder music would lift most.
- **Shared:** three lines for the new tool in `knip.json`, in the commit of that tool.
## What to change in AGENTS.md
Instead of "In `music/`, each part of a piece says...": "In `music/`, a piece is lines for strings. `index.ts` says which way the game goes through
it, `score.ts` what is played when and where it is silent, and `conductor.ts` goes from one to the next. `node scripts/sounds/ways.mjs` tells
what is cut, what clashes and how far each piece gets, and with `moments` it makes sound files."
