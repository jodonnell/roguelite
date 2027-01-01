import type { Antics } from "./antic"

export const treble: Antics = {
  gasps(at, { dust }) {
    dust(at, { count: 4, speed: 3, size: 18, vy: -6 })
  },
}
