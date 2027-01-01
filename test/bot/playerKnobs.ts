import type { Level } from "./bot"

/*
 * What makes a bot play like a player who was watched. Fitted on 2027-01-01 to 9 runs of
 * one player (about 30 minutes, one fight with a lord). After new recordings, run
 * `npm run replay <file> habits`, which tells how near each of these comes, and change them
 * here and nowhere else. Each says from which habit it comes.
 */
export const PLAYER: Level = {
  /** In the middle it presses another key 20 steps after a wind-up has begun near it. */
  reaction: 21,
  /** New presses a second: 2.8. */
  thinksEvery: 20,
  /** A third of all wind-ups near it got no answer at all. What it doesn't know adds to that. */
  goesOn: 0.1,
  /** Swings that had somebody in reach and hit nobody: 7% with a hero it knows well. */
  slips: 0.02,
  misjudges: 8,
  /** About a third of the wind-ups near it get no answer. */
  overlooks: 0.15,
  /** About a third of its hits it takes while it swings itself. */
  care: 2.4,
  /** A guess: nothing was counted of how it uses its knack. */
  tricks: 1,
  learns: {
    /** A guess: of no lord has more than one fight been seen. */
    lessons: 5,
    /** In that fight it took 45% off, and 57% of the time it was over 6 cells (360) away. */
    dares: 0.25,
    staysOff: 560,
    /** About a fifth of its hits come from behind, and a third at a lord. */
    missesBehind: 0.1,
    /** With a hero that it had just begun with, 12 to 26% of its swings missed. */
    newHands: 2,
  },
}
