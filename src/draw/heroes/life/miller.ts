import type { Life } from "./life"

/* The miller: there is more of him than of anybody else, and all of it goes on when he stops. */

export const millerLife: Life = () => ({
  weight: {
    knees: 4,
    nods: 0.4,
    head: 0.85,
    hand: 1,
    grip: { stiffness: 0.42, damping: 0.58 },
    swings: 0.8,
    rocks: 0.4,
    thrown: 1.15,
    lastWord: { farHandY: -34, tall: 0.04 },
  },
})
