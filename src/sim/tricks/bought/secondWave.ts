import { mightOf } from "@/src/sim/finds/harm"
import { launch } from "@/src/sim/shots"
import { show } from "@/src/sim/tricks/around"
import { toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const PARTS = [1.1, 1.8, 1.8]
const SIZE = 72
const SPEED = 13
const LASTS = 62

export const secondWave: Trick = {
  hear(run, level) {
    for (const place of toldBy(run, "angler", (what) => what === "surface")) {
      const { x } = place
      const { y } = run.hero
      show(run, "secondWave", "rolls", { x, y }, SPEED * LASTS)
      for (const way of [-1, 1]) {
        launch(run, {
          look: "surf",
          isFriendly: true,
          size: SIZE,
          damage: mightOf(run) * at(level, PARTS),
          gravity: 0,
          x: x + way * SIZE,
          y,
          vx: way * SPEED,
          vy: 0,
          lasts: LASTS,
          goesOn: true,
          bounces: level > 2 ? 1 : 0,
        })
      }
    }
  },
}
