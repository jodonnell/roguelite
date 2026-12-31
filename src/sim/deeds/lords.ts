import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { type Deed, gold, hasWon, health, strength } from "./deed"

const SHORT = 45 * STEPS_PER_SECOND
const THREAD = 5

/** What becomes of the lords of the castle. */
export const lords = {
  notAScratch: {
    name: "Not a Scratch",
    how: "Beat a lord without being hurt in its hall.",
    reward: strength(2),
    inRun: (_, feats) => feats.lords.some(({ isUnhurt }) => isUnhurt),
  },
  shellfish: {
    name: "Out of Its Shell",
    how: "Beat the Tollcrab.",
    reward: { type: "last", name: "Crabtree" },
    inRun: (_, feats) => feats.lords.some(({ kind }) => kind === "tollcrab"),
  },
  featherbed: {
    name: "Rude Awakening",
    how: "Beat the Eiderdowager.",
    reward: { type: "last", name: "Featherstone" },
    inRun: (_, feats) =>
      feats.lords.some(({ kind }) => kind === "eiderdowager"),
  },
  finalChord: {
    name: "The Final Chord",
    how: "Beat Dame Treble and her Huffkin.",
    reward: { type: "last", name: "Organstop" },
    inRun: (_, feats) =>
      feats.lords.some(({ kind }) => kind === "treble" || kind === "huffkin"),
  },
  weightOff: {
    name: "A Weight Off",
    how: "Beat the Hundredwight.",
    reward: { type: "last", name: "Featherweight" },
    inRun: (_, feats) =>
      feats.lords.some(({ kind }) => kind === "hundredwight"),
  },
  offTheRecord: {
    name: "Off the Record",
    how: "Beat the Stenotaph.",
    reward: { type: "last", name: "Inkerman" },
    inRun: (_, feats) => feats.lords.some(({ kind }) => kind === "stenotaph"),
  },
  byAThread: {
    name: "By a Thread",
    how: `Win with ${THREAD} health or less.`,
    reward: health(4),
    inRun: (run) => hasWon(run) && run.hero.health <= THREAD,
  },
  shortAudience: {
    name: "A Short Audience",
    how: "Beat a lord in less than 45 seconds.",
    reward: gold(120),
    inRun: (_, feats) => feats.lords.some(({ steps }) => steps < SHORT),
  },
} satisfies Record<string, Deed>
