import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import {
  findHold,
  HANDS,
  KICKS_FROM,
  swingOf,
} from "@/src/sim/weapons/ways/sloth"
import { mix, placeOf } from "../../between"
import { createPart } from "../../glass/part"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import { INK } from "../../look"
import type { Scene, WeaponLook } from "../weapon"
import { paw, SEGMENT, segments, sloths } from "./slothGlass"

const SCALE = 0.72
/** Its shoulders are so far from the hands of the hero, on the way up. */
const SHOULDERS = 62
const MOST = 34
/** In so many steps its arm is out, and back again. */
const OUT = 3
const BACK = 9
const TRAIL: StreakLook = {
  colors: ["#b8ffe8", "#fff0bc", "#5ad0b0"],
  taper: 0.2,
  width: 0.9,
}

type Place = Readonly<{ x: number; y: number }>

const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  const streaks = createStreaks()
  const mark = new Graphics()
  const arm = new Container()
  const links = Array.from({ length: MOST }, (_, i) => {
    const { view } = createPart(segments[i % 2])
    arm.addChild(view)
    return view
  })
  const hand = createPart(paw).view
  arm.addChild(hand)
  behind.addChild(streaks.view, arm)
  before.addChild(mark)
  let lastStep = -1
  let time = 0
  /** Where it has last held on, and how much of the arm is out. */
  let at: Place | null = null
  let out = 0
  let wasOut = 0
  let isTrailing = false
  let next: Place | null = null

  const leaveLight = (run: Run, isFast: boolean) => {
    if (!isFast) {
      isTrailing = false
      return
    }
    if (!isTrailing) streaks.begin(TRAIL)
    isTrailing = true
    const { x, y } = run.hero
    streaks.add({ outer: { x, y: y - 4 }, inner: { x, y: y - 58 } })
  }

  return {
    behind,
    before,
    step(run) {
      const { hero, events, rooms, step } = run
      const { craft } = hero
      if (events.some(({ type }) => type === "room")) {
        streaks.clear()
        at = null
        out = 0
        wasOut = 0
      }
      if (step === lastStep) return
      lastStep = step
      time += 1
      streaks.step()
      if (craft?.of !== "sloth") return
      wasOut = out
      const { hold } = craft
      if (hold) {
        if (at?.x !== hold.x || at.y !== hold.y) {
          out = 0
          wasOut = 0
        }
        at = { x: hold.x, y: hold.y }
        out = Math.min(1, out + 1 / OUT)
      } else out = Math.max(0, out - 1 / BACK)
      leaveLight(run, swingOf(craft) >= KICKS_FROM)
      const looks = !run.ending && (hero.held.up || !hero.isGrounded)
      next = looks ? findHold(hero, rooms[run.at].grid) : null
      if (hold && !hero.held.up) next = null
    },
    draw(run, alpha) {
      const { hero, freeze } = run
      const part = freeze > 0 ? 1 : alpha
      streaks.draw(part)
      mark.clear()
      if (next && next.x !== at?.x) {
        // Three little claws: it could hold on here.
        const near = 0.5 + 0.2 * Math.sin(time * 0.16)
        for (const aside of [-17, 0, 17]) {
          mark
            .poly([
              next.x + aside - 8,
              next.y + 2,
              next.x + aside + 8,
              next.y + 2,
              next.x + aside * 0.8,
              next.y + 28,
            ])
            .fill({ color: "#c8ffec", alpha: near + 0.3 })
            .stroke({ color: INK, width: 4, join: "miter" })
        }
      }
      const long = mix(wasOut, out, part)
      arm.visible = at !== null && long > 0.01
      if (!at || !arm.visible) return
      const { x, y } = placeOf(hero, part)
      const from = { x, y: y - HANDS }
      const far = Math.hypot(at.x - from.x, at.y - from.y)
      const way = Math.atan2(at.y - from.y, at.x - from.x)
      const [aside, down] = [Math.cos(way), Math.sin(way)]
      const first = Math.min(far, SHOULDERS)
      const end = first + (far - first) * long
      const count = Math.min(
        MOST,
        Math.max(1, Math.ceil((end - first) / (SEGMENT * SCALE))),
      )
      const each = (end - first) / count
      links.forEach((link, i) => {
        link.visible = i < count
        const along = first + (i + 0.5) * each
        link.position.set(from.x + aside * along, from.y + down * along)
        link.rotation = way
        // Wool that is pulled gets longer, and thinner.
        link.scale.set((each / SEGMENT) * 1.02, SCALE * 1.15)
      })
      hand.position.set(from.x + aside * end, from.y + down * end)
      // It has turned up its claws, whichever way it hangs.
      hand.rotation = long > 0.98 ? mix(way, -Math.PI / 2, 0.6) : way
      hand.scale.set(SCALE * 1.3)
    },
  }
}

export const slothScene: WeaponLook["scene"] = {
  pictures: [paw, ...segments, ...sloths],
  create,
}
