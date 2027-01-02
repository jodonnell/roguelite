# Slower, in place of signs

**An attack is easy to see now because there is time for it, and because the foe itself shows it: its own glass turns red from
within, and it holds its pose until it strikes.** The ring, the large sign, the steam, the words and the dimming of all others are gone.
This takes the place of [warnings.md](warnings.md).

![A room with five foes: before the signs, with them, and now](../shots/slower/five.jpg)

[20 seconds side by side](../shots/slower/clip.mp4): with the signs on the left, now on the right.

- **Wind-ups.** No common foe, champion or hunter strikes sooner than 0.7 seconds after it begins. Heavy ones take 0.75 to 0.95. The bite
  of the hunter had 0.33, the yolkel 0.43, the leaflet 0.43 and the hatboa 0.47. A further blow of a row may follow after half a second.
  The time is added where the pose is held. What follows is as quick and as strong as before. No rest had to be cut.
- **Shots** fly a quarter to a third slower, the fastest the most and the slowest a fifth, as far as before. Arcs land where they were aimed.
  Nothing crosses faster than 510 pixels a second (it was up to 1390, by the hunter). What is struck back is as quick as ever.
  The great bell has the most in the air at once: 12 notes, as before. `calm.test.ts` holds all of this for every foe to come.
- **Arrows at the edge** are left only for a shot that is about to fly in. **The sound** is as loud as before the signs.
- **A foe that no blow stops** stays red while it is hit. If the red goes out, you have stopped it; if it stays, get away.
  The body alone can say that, so I would keep the rule: without it, and with longer wind-ups, mashing would beat everything.

![Left with the signs, right now: a foe that no blow stops, and foes that throw](../shots/slower/fights.jpg)

**Measured with bots,** alone in every room with foes, 288 fights each for `player` and 216 for the beginner:

|                                  | `player` before | now  | beginner before | now  |
| -------------------------------- | --------------- | ---- | --------------- | ---- |
| warnings answered                | 70%             | 70%  | 95%             | 96%  |
| hits by a foe, in each room      | 1.52            | 1.45 | 0.76            | 0.67 |
| hits by a shot                   | 0.85            | 0.88 | 0.55            | 0.54 |
| health lost                      | 53              | 53   | 32              | 29   |
| seconds until the room was clear | 17.2            | 19.4 | 17.9            | 16.9 |

Nothing got harder, but little got easier for them: how often a bot overlooks a warning is a fixed number, and it sees no picture.
`npm run warned`: the eye missed 2 of 23 warnings, and 5 of 20 with the signs. `npm run clear`, seven fights of parts one
and two: a foe got lost in the picture in 11% of all looks (it was 15%), and in 5% of its wind-ups (7%).

**To know:** most heroes now run faster than most shots fly, so one can run away from them, and into one from behind.
With one plain jump you are down again before the hatboa springs: hopping once to tease it is now safe for everybody.
Lords keep their times and shots, and have only lost the signs. Whether a player answers more warnings, only new recordings can tell.
