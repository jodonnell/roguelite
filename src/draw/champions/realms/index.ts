import { Container, Graphics } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { buttress } from "./buttress"
import { crumbailiff } from "./crumbailiff"
import { lonesole } from "./lonesole"
import type { Realm } from "./realm"
import { slipsmith } from "./slipsmith"
import { tapewyrm } from "./tapewyrm"

/** Those that change the room around them. */
const realms: Partial<Record<FoeName, () => Realm>> = {
  buttress,
  crumbailiff,
  lonesole,
  slipsmith,
  tapewyrm,
}

type RealmsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

export const createRealmsView = (): RealmsView => {
  const view = new Container()
  const known = Object.entries(realms).map(([kind, create]) => ({
    kind,
    realm: create(),
  }))
  for (const { realm } of known) if (realm.view) view.addChild(realm.view)
  const paint = new Graphics()
  view.addChildAt(paint, 0)
  return {
    view,
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      const scene = { paint, grid, time: run.step, alpha, run }
      paint.clear()
      for (const { kind, realm } of known) {
        const lords = foes.filter((foe) => foe.reign && foe.kind === kind)
        realm.draw(lords, scene)
      }
    },
  }
}
