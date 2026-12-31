import { type Deed, hasWon, health, strength } from "./deed"

const THREAD = 5

/** What becomes of the lords of the castle. */
export const lords = {
  notAScratch: {
    name: "Not a Scratch",
    how: "Beat a lord without being hurt in its hall.",
    reward: strength(2),
    inRun: (_, feats) => feats.lords.some(({ isUnhurt }) => isUnhurt),
  },
  byAThread: {
    name: "By a Thread",
    how: `Win with ${THREAD} health or less.`,
    reward: health(4),
    inRun: (run) => hasWon(run) && run.hero.health <= THREAD,
  },
} satisfies Record<string, Deed>
