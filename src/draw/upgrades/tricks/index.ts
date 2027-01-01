import { Container, Graphics } from "pixi.js"
import { placeOf } from "@/src/draw/between"
import type { Spots } from "@/src/draw/look"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import { createDoorKnocker } from "./doorKnocker"
import { createFallingPiano } from "./fallingPiano"
import { createHelpingHand } from "./helpingHand"
import { createFirmHandshake } from "./firmHandshake"
import { createHenWings } from "./henWings"
import { createLongGoodbye } from "./longGoodbye"
import { createLongSecond } from "./longSecond"
import { createPackedTrunk } from "./packedTrunk"
import { createYoungest } from "./youngest"
import type { TrickView } from "./look"

/** What the trick of each puts into the room, from the back to the front. */
const creators: Partial<Record<UpgradeName, () => TrickView>> = {
  fallingPiano: createFallingPiano,
  doorKnocker: createDoorKnocker,
  helpingHand: createHelpingHand,
  longSecond: createLongSecond,
  packedTrunk: createPackedTrunk,
  henWings: createHenWings,
  longGoodbye: createLongGoodbye,
  youngest: createYoungest,
  firmHandshake: createFirmHandshake,
}

/** What tricks that were bought put into the room. */
export const createTricksView = () => {
  const under = new Graphics()
  const over = new Graphics()
  const behind = new Container({ children: [under] as Container[] })
  const before = new Container({ children: [over] as Container[] })
  const far = new Container()
  /** Each is made when the first hero has it. */
  const views = new Map<UpgradeName, TrickView>()
  const names = Object.keys(creators) as UpgradeName[]

  const viewOf = (name: UpgradeName) => {
    const known = views.get(name)
    if (known) return known
    const made = creators[name]?.()
    if (!made) return null
    views.set(name, made)
    if (made.far) far.addChild(made.far)
    if (made.behind) behind.addChild(made.behind)
    if (made.before) before.addChild(made.before)
    return made
  }

  return {
    far,
    behind,
    before,
    draw(run: Run, alpha: number, spots: Spots) {
      under.clear()
      over.clear()
      const now = run.step + alpha
      const { x, y } = placeOf(run.hero, alpha)
      for (const name of names) {
        const level = run.levels[name] ?? 0
        const view = level > 0 && !run.ending ? viewOf(name) : views.get(name)
        if (!view) continue
        if (level > 0 && !run.ending) {
          view.draw({ run, alpha, now, x, y, spots, under, over }, level)
          continue
        }
        if (view.far) view.far.visible = false
        if (view.behind) view.behind.visible = false
        if (view.before) view.before.visible = false
      }
    },
  }
}
