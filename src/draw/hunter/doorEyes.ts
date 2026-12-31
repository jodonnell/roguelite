import { Container, Graphics } from "pixi.js"
import { nearingOf } from "@/src/sim/hunter/nearing"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT } from "../stage"
import { createPart } from "../glass/part"
import { eyesIn } from "../foes/vespergilt"

/** So near to the door it has to be for its eyes to be seen in there. */
const SEEN_FROM = 0.62
const FADES = 0.06
const DARK = { reach: 96, color: "#0c0618" }

/** Who comes next has eyes that are seen in the dark behind the door. */
export const createDoorEyesView = () => {
  const dark = new Graphics()
  for (const part of [1, 0.8, 0.6, 0.42]) {
    dark
      .circle(0, 0, DARK.reach * part)
      .fill({ color: DARK.color, alpha: 0.32 })
  }
  const eyes = createPart(eyesIn("angry")).view
  eyes.scale.set(0.9)
  const view = new Container({ children: [dark, eyes], visible: false })
  view.alpha = 0
  let at = -1
  return {
    view,
    step(run: Run) {
      if (at !== run.at) view.alpha = 0
      at = run.at
      const nearing = nearingOf(run)
      const isHunting = run.hunter?.mood === "hunts"
      const door = nearing?.door ?? null
      const isSeen =
        isHunting && door !== null && (nearing?.near ?? 0) > SEEN_FROM
      view.alpha += ((isSeen ? 1 : 0) - view.alpha) * FADES
      view.visible = view.alpha > 0.02
      if (isSeen) {
        const { left, right, top, bottom } = run.rooms[run.at].doors[door].box
        const y = (top + bottom) / 2
        view.position.set((left + right) / 2, Math.min(y, top + STAGE_HEIGHT))
      }
      // It looks at whoever it wants.
      const way = Math.sign(run.hero.x - view.x)
      eyes.position.set(way * 5, Math.sin(run.step / 34) * 5)
      eyes.scale.y = run.step % 210 < 7 ? 0.1 : 0.9
    },
  }
}
