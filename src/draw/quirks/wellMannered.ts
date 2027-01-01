import type { QuirkLook } from "./look"

const SAYS = [
  "after you.",
  "well fought.",
  "my compliments.",
  "do mind the step.",
  "a pleasure.",
  "charmed, I'm sure.",
  "so sorry.",
  "regards to all at home.",
  "most kind.",
  "until next time.",
]
/** It says something with every bow but not the same thing twice in a row. */
export const wellMannered: QuirkLook = ({ shout, burst }) => {
  let bows = 0
  return {
    step({ hero, events }) {
      for (const { type } of events) {
        if (type !== "bow") continue
        const x = hero.x + hero.facing * 50
        shout(
          SAYS[(bows * 3) % SAYS.length],
          { x, y: hero.y - 150 },
          { size: 30, color: "#ffe9c0", rises: 2 },
        )
        burst(
          { x: hero.x - hero.facing * 20, y: hero.y - 10 },
          {
            count: 6,
            colors: ["#ffe9c0", "#ffd45a"],
            vy: -3,
            speed: 4,
            size: 16,
          },
        )
        bows += 1
      }
    },
  }
}
