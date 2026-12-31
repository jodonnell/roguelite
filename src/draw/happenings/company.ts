import { Container } from "pixi.js"
import { giftOf } from "@/src/sim/happenings/gifts/give"
import type { GiftName } from "@/src/sim/happenings/gifts"
import type { ActorLook } from "@/src/sim/happenings/happening"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { errandParcel } from "./errand"
import { actorArts } from "./index"
import { group, hung } from "./look"
import { saltGlass } from "./wedding"

/** Who runs after the hero for the rest of the run. */
const FOLLOWERS: readonly (readonly [GiftName, Exclude<ActorLook, "foe">])[] = [
  ["stool", "stool"],
  ["debt", "pig"],
  ["years", "sevenYears"],
  ["luck", "sevenYears"],
]
/** They are smaller than when they stood still, so that they aren't in the way. */
const SIZE = 0.74
/** The hero leaves a place behind every so many pixels, and each is so many behind. */
const EVERY = 12
const BEHIND = 8
const MOST = 60
const LEAST_PACE = 2
const CATCHES_UP = 0.12
/** For so long a stool stands in the air where it was needed. */
const STANDS = 13

type Place = { x: number; y: number }
type Follower = Place & {
  wasX: number
  wasY: number
  figure: ReturnType<(typeof actorArts)["stool"]["create"]>
  facing: number
  /** For how many more steps it stands where it was stepped on. */
  stands: number
}

/** Friends who trot behind the hero, and what it carries. Nobody meets them. */
export const createCompanyView = () => {
  const behind = new Container()
  const salt = hung(saltGlass)
  salt.scale.set(0.42)
  const parcel = hung(errandParcel)
  parcel.scale.set(0.62)
  const front = group(parcel, salt)
  const followers = new Map<GiftName, Follower>()
  let trail: Place[] = []
  let shown: Run | null = null
  let at = -1
  let clock = 0

  const clear = () => {
    for (const { figure } of followers.values()) {
      figure.view.destroy({ children: true })
    }
    followers.clear()
  }

  const stepOne = (one: Follower, target: Place, run: Run, order: number) => {
    one.wasX = one.x
    one.wasY = one.y
    if (one.stands > 0) {
      one.stands -= 1
      return
    }
    const across = target.x - one.x
    const down = target.y - one.y
    const far = Math.hypot(across, down)
    if (far < 3 + order) return
    const pace = Math.min(far, Math.max(LEAST_PACE, far * CATCHES_UP))
    one.x += (across / far) * pace
    one.y += (down / far) * pace
    if (Math.abs(across) > 6) one.facing = across > 0 ? 1 : -1
    else one.facing = run.hero.x > one.x ? 1 : -1
  }

  return {
    behind,
    front,
    step(run: Run) {
      clock += 1
      const { hero, events } = run
      if (run !== shown) clear()
      const isNew = run !== shown || run.at !== at
      shown = run
      at = run.at
      if (isNew) {
        trail = [{ x: hero.x, y: hero.y }]
        for (const one of followers.values()) {
          Object.assign(one, { x: hero.x, y: hero.y, stands: 0 })
        }
      }
      const last = trail[0]
      const isOn = hero.isGrounded || Math.abs(hero.vy) < 0.5
      if (isOn && Math.hypot(hero.x - last.x, hero.y - last.y) > EVERY) {
        trail.unshift({ x: hero.x, y: hero.y })
        trail.length = Math.min(trail.length, MOST)
      }
      let order = 0
      for (const [name, look] of FOLLOWERS) {
        const gift = giftOf(run, name)
        const known = followers.get(name)
        if (!gift) {
          known?.figure.view.destroy({ children: true })
          followers.delete(name)
          continue
        }
        let one = known
        if (!one) {
          const { x, y } = gift
          const figure = actorArts[look].create()
          behind.addChild(figure.view)
          one = { x, y, wasX: x, wasY: y, figure, facing: 1, stands: 0 }
          followers.set(name, one)
        }
        order += 1
        const place = trail[Math.min(trail.length - 1, order * BEHIND)]
        stepOne(one, place, run, order)
        // It is just where one needs it.
        const jump = events.find(({ type }) => type === "airJump")
        if (name === "stool" && jump) {
          const { x, y } = hero
          Object.assign(one, { x, y: y + 40, wasX: x, wasY: y + 40 })
          one.stands = STANDS
        }
      }
    },
    draw(run: Run, alpha: number, back: Readonly<{ x: number; y: number }>) {
      const now = clock + alpha
      for (const one of followers.values()) {
        const { figure, x, y, wasX, wasY, facing } = one
        figure.view.position.set(mix(wasX, x, alpha), mix(wasY, y, alpha))
        figure.view.scale.set(SIZE * facing, SIZE)
        const pace = Math.hypot(x - wasX, y - wasY)
        figure.draw({ does: "", since: 99, now, mouth: 0, pace, counts: {} })
      }
      const { hero } = run
      const isUp = run.ending !== "fallen"
      salt.visible = isUp && !!giftOf(run, "pinch")
      salt.position.set(back.x + hero.facing * 14, back.y - 6)
      salt.rotation = 0.06 * Math.sin(now * 0.08)
      parcel.visible = isUp && !!giftOf(run, "parcel")
      parcel.position.set(back.x - hero.facing * 12, back.y + 34)
      parcel.rotation = 0.05 * Math.sin(now * 0.07) - hero.facing * 0.1
    },
  }
}
