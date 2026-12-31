/** Six foes that all warn, strike and are hit while the hero does all it can. */
const crowd = [
  "biter",
  "gavelkind",
  "lonesole",
  "pewter",
  "dandelord",
  "slipsmith oil",
]
const hits = ["biter", "gavelkind", "lonesole", "pewter", "dandelord"]

/** Moments in which much is heard at once: when, of which group, and which. */
export const SCENES = {
  /** Twenty that begin in the same step, with nothing to make them one. */
  "twenty-at-once": {
    seconds: 5,
    hasMusic: true,
    scene: [
      ...crowd.map((name) => [1, "warnings", name]),
      ...hits.map((name) => [1, "foes", `${name} hit`]),
      ...hits.slice(0, 3).map((name) => [1, "foes", `${name} fell`]),
      [1, "the hero", "bellguard swings"],
      [1, "the hero", "slam"],
      [1, "knacks", "bellguard ring"],
      [1, "furniture", "slammed"],
      [1, "finds", "coin"],
      [1, "finds", "jar"],
    ],
  },
  /** The hero is hurt in the thick of it. */
  "hurt-in-a-crowd": {
    seconds: 5,
    hasMusic: true,
    scene: [
      ...crowd.map((name, i) => [1 + i * 0.1, "warnings", name]),
      ...hits.map((name, i) => [1.1 + i * 0.13, "foes", `${name} hit`]),
      [1.4, "the hero", "foxglove is hurt"],
      [1.4, "foes", "biter fell"],
      [1.5, "the hero", "slam"],
    ],
  },
}
