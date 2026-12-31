import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { mix } from "../../between"
import { createPart } from "../../glass/part"
import type { Scene, WeaponLook } from "../weapon"
import { clothes, suitcases } from "./suitcaseGlass"

/** So many pieces fly to each side, and for so many steps they are seen. */
const EACH = 5
const LASTS = 34
const FADES = 11
const SCALE = 0.78
/** How high they fly: no higher than the burst hits. */
const HIGHEST = 74

/**
 * All that was packed flies out along the floor when it bursts, just as far to both
 * sides as that hits.
 */
const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  const pieces = [-1, 1].flatMap((way) =>
    Array.from({ length: EACH }, (_, i) => {
      const { view } = createPart(
        clothes[(i + (way > 0 ? 2 : 0)) % clothes.length],
      )
      view.visible = false
      // The farthest ones fly behind whoever is hit, or nobody would be seen.
      ;(i % 2 ? before : behind).addChild(view)
      return { view, way, part: (i + 1) / EACH, i }
    }),
  )
  let lastStep = -1
  let age = LASTS
  let at = { x: 0, y: 0, middle: 0, reach: 0, force: 0, falls: 0 }
  return {
    behind,
    before,
    step(run: Run) {
      if (run.events.some(({ type }) => type === "room")) age = LASTS
      for (const event of run.events) {
        if (event.type !== "craft" || event.weapon !== "suitcase") continue
        if (event.what !== "lands") continue
        const { x, y, reach, force } = event
        at = { x: run.hero.x, y, middle: x, reach, force, falls: 0 }
        // Shaken out over somebody, it comes down on the floor by itself.
        if (!run.hero.isGrounded) at.falls = 0.16
        age = 0
      }
      if (run.step === lastStep) return
      lastStep = run.step
      age += 1
    },
    draw(run, alpha) {
      const time = age + (run.freeze > 0 ? 0 : alpha)
      const size = SCALE * (0.8 + 0.45 * at.force)
      for (const { view, way, part, i } of pieces) {
        view.visible = age < LASTS
        if (!view.visible) continue
        const out = 1 - (1 - Math.min(1, time / 15)) ** 3
        const end = at.middle + way * (at.reach - 18)
        const high = HIGHEST * (0.55 + (0.45 * ((i * 3) % 4)) / 3)
        const up = Math.sin(Math.min(1, time / 21) * Math.PI) * high
        view.position.set(
          mix(at.x, mix(at.x, end, part), out),
          at.y - 16 * size - up + at.falls * time ** 2,
        )
        view.rotation = way * (i * 1.3 + out * (2.4 + i * 0.7))
        const left = Math.min(1, (LASTS - time) / FADES)
        view.scale.set(size * way * (0.5 + 0.5 * out), size)
        view.alpha = Math.max(0, left)
      }
    },
  }
}

export const suitcaseScene: WeaponLook["scene"] = {
  pictures: [...clothes, ...suitcases],
  create,
}
