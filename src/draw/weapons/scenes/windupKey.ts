import { Container } from "pixi.js"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { MOST_TURNS } from "@/src/sim/weapons/ways/windupKey"
import { mix, placeOf } from "../../between"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import type { Scene, WeaponLook } from "../weapon"
import { littleShaft, littleWings, STICKS_OUT } from "./windupKeyGlass"

/** How far a turn of the key turns its wings, and how fast they get there. */
const QUARTER = Math.PI / 2
const EASE = 0.22
/** How fast they go round when the spring is let go. */
const WHIRS = 0.85
/** It is seen so far in from the edge of a foe, and at this part of its height. */
const INSET = 7
const AT_HEIGHT = 0.52
const TRAIL: StreakLook = {
  colors: ["#c8f4ff", "#58b8f0", "#ffd87a"],
  taper: 0.25,
  width: 0.9,
}

const createKey = () => {
  const wings = createPart(littleWings)
  const shaft = createPart(littleShaft)
  const halo = createHalo(littleWings, 30)
  halo.tint = "#9adcff"
  const turning = new Container({ children: [halo, wings.view] })
  turning.x = -STICKS_OUT
  const view = new Container({ children: [shaft.view, turning] })
  return {
    view,
    turning,
    halo,
    wings,
    streaks: createStreaks(),
    foe: -1,
    turn: 0,
    wasTurn: 0,
    goes: false,
    force: 0,
  }
}
type Key = ReturnType<typeof createKey>

const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  /** They are used again, as keys come and go. */
  const keys: Key[] = []
  let lastStep = -1
  let time = 0

  const keyFor = (foe: number): Key => {
    const known = keys.find((key) => key.foe === foe)
    if (known) return known
    const free = keys.find((key) => key.foe === -1)
    const key = free ?? createKey()
    if (!free) {
      keys.push(key)
      before.addChild(key.view)
      behind.addChild(key.streaks.view)
    }
    Object.assign(key, { foe, turn: 0, wasTurn: 0, goes: false, force: 0 })
    return key
  }

  const leaveLight = ({ streaks }: Key, foe: Foe, isFirst: boolean) => {
    // Behind it, or it would seem to be on a spit.
    const x = foe.x - Math.sign(foe.vx) * foe.width * 0.4
    if (isFirst) streaks.begin(TRAIL)
    const middle = foe.y - foe.height / 2
    const half = Math.min(20, foe.height * 0.2)
    streaks.add({
      outer: { x, y: middle - half },
      inner: { x, y: middle + half },
    })
  }

  return {
    behind,
    before,
    step(run) {
      const { craft } = run.hero
      if (run.events.some(({ type }) => type === "room")) {
        for (const { streaks } of keys) streaks.clear()
      }
      if (run.step === lastStep) return
      lastStep = run.step
      time += 1
      const all = craft?.of === "windupKey" ? craft : null
      for (const { foe, turns } of all?.wound ?? []) {
        const key = keyFor(foe)
        key.wasTurn = key.turn
        key.turn += (turns * QUARTER - key.turn) * EASE
        key.force = turns / MOST_TURNS
      }
      for (const whir of all?.whirs ?? []) {
        const key = keyFor(whir.foe)
        const isFirst = !key.goes
        key.goes = true
        key.wasTurn = key.turn
        key.turn -= WHIRS
        key.force = 1
        const foe = foeWith(run, whir.foe)
        if (foe) leaveLight(key, foe, isFirst)
      }
      for (const key of keys) {
        key.streaks.step()
        const isThere =
          all?.wound.some(({ foe }) => foe === key.foe) ||
          all?.whirs.some(({ foe }) => foe === key.foe)
        if (!isThere) key.foe = -1
      }
    },
    draw(run, alpha) {
      const part = run.freeze > 0 ? 1 : alpha
      for (const key of keys) {
        const { view, turning, halo, streaks, force, goes } = key
        streaks.draw(part)
        const foe = foeWith(run, key.foe)
        view.visible = !!foe
        if (!foe) continue
        const { x, y } = placeOf(foe, part)
        const isTight = force === 1 && !goes
        const shiver = isTight ? Math.sin(time * 2.1) * 1.8 : 0
        view.position.set(
          x - foe.facing * (foe.width / 2 - INSET) + shiver,
          y - foe.height * AT_HEIGHT,
        )
        const size = 0.85 + force * 0.3
        view.scale.set(foe.facing * size, size)
        // It goes round the shaft, so from the side it gets thin and wide again.
        const seen = Math.cos(mix(key.wasTurn, key.turn, part))
        turning.scale.y = Math.sign(seen || 1) * Math.max(0.16, Math.abs(seen))
        halo.alpha = isTight ? 0.8 + Math.sin(time * 0.35) * 0.2 : force * 0.5
      }
    },
  }
}

export const windupKeyScene: WeaponLook["scene"] = {
  pictures: [littleWings, littleShaft],
  create,
}
