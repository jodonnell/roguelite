import { Container, Graphics } from "pixi.js"
import { isPlunging, swingPhase } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "./between"
import { heroLooks } from "./heroes"
import { HAND, INK, plain, white } from "./look"
import { createSquash } from "./squash"

type HeroView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** A picture of a hero with its weapon at rest, as on the heirs' cards. */
export const drawHero = (name: HeroName): Container => {
  const picture = new Container()
  const body = new Graphics()
  const weapon = new Graphics()
  heroLooks[name].body(body, plain)
  heroLooks[name].weapon(weapon, plain)
  weapon.position.set(HAND.x, HAND.y)
  weapon.rotation = REST_ANGLE
  picture.addChild(weapon, body)
  return picture
}

const REST_ANGLE = -1.1
/** A swing goes down, and the next comes up again. */
const DOWN_SWING = { from: -2.5, to: 0.75 }
const UP_SWING = { from: 1.1, to: -1.9 }
/** For how many steps the arc is still seen after the swing. */
const TRAIL_STEPS = 7

/**
 * The blade is drawn this many steps ahead: a hit stops everything in the first
 * step that cuts, and by then the blade has to be seen on what it hits.
 */
const CUT_AHEAD = 1.5

const easeOut = (part: number) => 1 - (1 - part) ** 3

export const createHeroView = (): HeroView => {
  const view = new Container()
  const picture = new Container()
  const trail = new Graphics()
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  const squash = createSquash()
  let shown: HeroName | null = null
  let time = 0
  let layers = { normal: new Container(), flash: new Container() }
  let weapons: Graphics[] = []
  view.addChild(trail, picture, moth)

  const build = (name: HeroName) => {
    for (const child of picture.removeChildren()) {
      child.destroy({ children: true })
    }
    weapons = []
    const drawn = [plain, white].map((paint) => {
      const layer = new Container()
      const body = new Graphics()
      const weapon = new Graphics()
      heroLooks[name].body(body, paint)
      heroLooks[name].weapon(weapon, paint)
      layer.addChild(weapon, body)
      weapons.push(weapon)
      picture.addChild(layer)
      return layer
    })
    layers = { normal: drawn[0], flash: drawn[1] }
    shown = name
  }

  /** Where the weapon points, and how much of the arc behind it is seen. */
  const poseOf = (run: Run, alpha: number) => {
    const { hero, stats } = run
    const steps = hero.moveSteps + (run.freeze > 0 ? 0 : alpha)
    const phase = swingPhase(hero, stats)
    if (hero.move === "plunge") return { angle: Math.PI / 2, arc: null }
    if (!phase) return { angle: REST_ANGLE, arc: null }
    const { from, to } = hero.swings % 2 ? DOWN_SWING : UP_SWING
    const { windup, active, recovery } = stats
    if (phase === "windup") {
      return { angle: mix(REST_ANGLE, from, steps / windup), arc: null }
    }
    const isCutting = phase === "active"
    const cutSteps = Math.min(active, steps - windup + CUT_AHEAD)
    const done = isCutting ? easeOut(cutSteps / active) : 1
    const after = Math.max(0, steps - windup - active)
    const cut = mix(from, to, done)
    const back = Math.min(1, after / recovery) ** 2
    const alphaLeft = Math.max(0, 1 - after / TRAIL_STEPS)
    return {
      angle: mix(cut, REST_ANGLE, back),
      arc: alphaLeft > 0 ? { from, to: cut, alpha: alphaLeft } : null,
    }
  }

  /** A sickle from where the cut began to where the weapon is now. */
  const drawArc = (
    { from, to, alpha }: { from: number; to: number; alpha: number },
    reach: number,
    color: string,
  ) => {
    const points: number[] = []
    const count = 14
    for (let i = 0; i <= count; i += 1) {
      const angle = mix(from, to, i / count)
      points.push(Math.cos(angle) * reach, Math.sin(angle) * 112)
    }
    for (let i = count; i >= 0; i -= 1) {
      const angle = mix(from, to, i / count)
      const inner = 1 - 0.55 * (i / count)
      points.push(
        Math.cos(angle) * reach * inner,
        Math.sin(angle) * 112 * inner,
      )
    }
    trail.poly(points).fill({ color, alpha: alpha * 0.85 })
  }

  return {
    view,
    step(run) {
      time += 1
      for (const { type } of run.events) {
        if (type === "jump" || type === "airJump") squash.hit(0.24)
        if (type === "bounce") squash.hit(0.3)
        if (type === "land") squash.hit(-0.16)
        if (type === "slam") squash.hit(-0.32)
        if (type === "heroHurt") squash.hit(-0.25)
        if (type === "hiccup") squash.hit(0.2)
      }
      if (run.freeze === 0) squash.step()
    },
    draw(run, alpha) {
      const { hero, stats, heir } = run
      if (shown !== heir.hero) build(heir.hero)
      const { x, y } = placeOf(hero, alpha)
      view.position.set(x, y)
      const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
      const stride = isRunning ? Math.sin(time * 0.45) : 0
      const isDashing = hero.move === "dash"
      const tall = squash.scale() * (isDashing ? 0.8 : 1)
      picture.scale.set((hero.facing * (isDashing ? 1.35 : 1)) / tall, tall)
      picture.y = -Math.abs(stride) * 7
      picture.rotation =
        hero.move === "hurt" || run.ending === "fallen"
          ? -hero.facing * (run.ending === "fallen" ? 1.35 : 0.3)
          : (hero.vx / 200) * (hero.isGrounded ? 1 : 0.6) + stride * 0.03

      const { angle, arc } = poseOf(run, alpha)
      for (const weapon of weapons) {
        weapon.rotation = angle
        const isDown = hero.move === "plunge"
        weapon.position.set(isDown ? 4 : HAND.x, isDown ? -40 : HAND.y)
      }
      trail.clear()
      trail.scale.x = hero.facing
      const { trail: color } = heroLooks[heir.hero]
      trail.position.set(0, -66)
      if (arc) drawArc(arc, stats.reach, color)
      if (isPlunging(hero)) {
        trail.poly([-30, -170, 0, -330, 30, -170, 22, 60, -22, 60])
        trail.fill({ color, alpha: 0.5 })
      }
      if (isDashing) {
        trail.poly([0, -40, -190, 0, 0, 44]).fill({ color, alpha: 0.5 })
      }

      const isJustHurt = hero.move === "hurt" && hero.moveSteps < 5
      layers.flash.visible = isJustHurt
      layers.normal.visible = !isJustHurt
      const isBlinking =
        hero.safeSteps > 0 && !run.ending && hero.move !== "hurt"
      picture.alpha = isBlinking && time % 8 < 4 ? 0.45 : 1
      moth.visible = hero.moths > 0
      moth.position.set(
        Math.cos(time / 17) * 58,
        -100 + Math.sin(time / 11) * 30,
      )
      moth.scale.x = 0.6 + Math.abs(Math.sin(time / 3)) * 0.4
    },
  }
}
