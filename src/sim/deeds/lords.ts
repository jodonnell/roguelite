import { type Deed, hasWon, health, strength } from "./deed"

const THREAD = 5

/** What becomes of the lords of the castle. */
export const lords = {
  notAScratch: {
    name: "Not a Scratch",
    how: "Beat a boss without being hurt in its room.",
    reward: strength(2),
    inRun: (_, feats) => feats.lords.some(({ isUnhurt }) => isUnhurt),
  },
  offTheRecord: {
    name: "Off the Record",
    how: "Beat the Stenotaph.",
    reward: { type: "last", name: "Inkerman" },
    inRun: (_, feats) => feats.lords.some(({ kind }) => kind === "stenotaph"),
  },
  noInterest: {
    name: "No Interest",
    how: "Beat the Vespergilt, who hunts for gold.",
    reward: { type: "last", name: "Goldhunter" },
    inRun: ({ hunter }) => !!hunter?.isBeaten,
  },
  byAThread: {
    name: "By a Thread",
    how: `Win with ${THREAD} health or less.`,
    reward: health(4),
    inRun: (run) => hasWon(run) && run.hero.health <= THREAD,
  },
} satisfies Record<string, Deed>
