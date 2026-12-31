import { Container, Graphics } from "pixi.js"
import { placeOf } from "@/src/draw/between"
import type { Spots } from "@/src/draw/look"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import { createButterKnife } from "./butterKnife"
import { createFallingPiano } from "./fallingPiano"
import { createHelpingHand } from "./helpingHand"
import { createJuggler } from "./juggler"
import type { TrickView } from "./look"
import {
  createBakersDozen,
  createGossip,
  createOldGrudges,
  createOverripe,
} from "./onFoes"
import {
  createBoilingOver,
  createDoorKnocker,
  createEvensong,
  createHeldBreath,
  createInkFingers,
  createReadAloud,
} from "./onHero"
import { createSpiltMilk } from "./spiltMilk"
import { createWelcomeMat } from "./welcomeMat"
import { createWholeFamily } from "./wholeFamily"

/** What the trick of each puts into the room, from the back to the front. */
const creators: Partial<Record<UpgradeName, () => TrickView>> = {
  welcomeMat: createWelcomeMat,
  spiltMilk: createSpiltMilk,
  fallingPiano: createFallingPiano,
  overripe: createOverripe,
  bakersDozen: createBakersDozen,
  oldGrudges: createOldGrudges,
  gossip: createGossip,
  readAloud: createReadAloud,
  heldBreath: createHeldBreath,
  evensong: createEvensong,
  inkFingers: createInkFingers,
  boilingOver: createBoilingOver,
  juggler: createJuggler,
  doorKnocker: createDoorKnocker,
  wholeFamily: createWholeFamily,
  butterKnife: createButterKnife,
  helpingHand: createHelpingHand,
}

/** What tricks that were bought put into the room. */
export const createTricksView = () => {
  const under = new Graphics()
  const over = new Graphics()
  const behind = new Container({ children: [under] as Container[] })
  const before = new Container({ children: [over] as Container[] })
  /** Each is made when the first hero has it. */
  const views = new Map<UpgradeName, TrickView>()
  const names = Object.keys(creators) as UpgradeName[]

  const viewOf = (name: UpgradeName) => {
    const known = views.get(name)
    if (known) return known
    const made = creators[name]?.()
    if (!made) return null
    views.set(name, made)
    if (made.behind) behind.addChild(made.behind)
    if (made.before) before.addChild(made.before)
    return made
  }

  return {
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
        if (view.behind) view.behind.visible = false
        if (view.before) view.before.visible = false
      }
    },
  }
}
