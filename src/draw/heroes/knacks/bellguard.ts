import { Container, Graphics, type PointData } from "pixi.js"
import {
  type BellguardKnack,
  MOST_TOLLS,
  OVER_STEPS,
  RING_WITHIN,
  TOLL_REACH,
  TOLL_STEPS,
} from "@/src/sim/heroes/knacks/bellguard"
import { isUnhurried } from "@/src/sim/heroes/knacks/bell/clapper"
import { isReeling, REELS_STEPS } from "@/src/sim/heroes/knacks/bell/payBack"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf } from "../../between"
import type { Glass } from "../../glass/paintPart"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { INK } from "../../look"
import { createBellWaves } from "./bellWaves"
import { createButter } from "./butter"
import type { KnackLook } from "./look"

const GOLD = ["#ffd45a", "#fff2b8", "#ffb93a"]
/** What he gives back is hotter than what he has saved. */
const EMBER = ["#fff2b8", "#ffb03a", "#ff7a2e"]
const PALE = ["#fff8e0", "#ffe9a0", "#ffffff"]
const BRONZE = ["#e39a35", "#b8702c", "#ffcf4a"]
const BUTTER = ["#ffe27a", "#fff6c8", "#ffd23a"]
const DUST = ["#cfd6ff", "#9aa6e0"]

/** One toll, as a small bell with its clapper: it hangs from 0, 0. */
const smallBell: Glass = [
  {
    points: [-5, 30, 0, 24, 5, 30, 4, 37, -4, 37],
    colors: ["#fff2b8"],
    light: 1.5,
    outer: 3,
  },
  {
    points: [-17, 28, -13, 20, -9, 3, 0, -3, 9, 3, 13, 20, 17, 28, 0, 31],
    colors: ["#ffc62e", "#ffdf6e"],
    light: 1.45,
    outer: 3.5,
    inner: 2,
    cut: (x) => (x < 1 ? 0 : 1),
  },
]
/** What goes round a head that was knocked. */
const spark: Glass = [
  {
    points: [0, -13, 4, -4, 13, 0, 4, 4, 0, 13, -4, 4, -13, 0, -4, -4],
    colors: ["#fff2b8"],
    isSharp: true,
    light: 1.6,
    outer: 2.6,
  },
]
/** The bell as it stands over him, for the light around it. */
const standing: Glass = [
  {
    points: [
      -46, 0, -38, -16, -31, -52, -19, -84, 0, -96, 19, -84, 31, -52, 38, -16,
      46, 0,
    ],
    colors: ["#ffffff"],
  },
]

const SPARKS = 3
/** So many bells ring round whoever was paid back, as each blow counts for more then. */
const REELS = 5
/** They send out a ring so often. */
const REELS_EVERY = 20
/** A bell that slides this fast scrapes. */
const SCRAPES_FROM = 6
/** Each foe that is stunned has as many, up to so many foes. */
const MOST_STUNNED = 8
/** A blow stops a foe for so long as well. That is no daze. */
const DAZED_FROM = 17
/** The tolls sway over his head, this far apart. */
const TOLLS_APART = 34
const TOLLS_ABOVE = 168
const TOLL_SIZE = 0.72
/** How brightly he shines himself, by the light that he has. */
const SHINES = [0, 0.32, 0.55, 0.85]
/** They tremble before they fade. */
const FADING_STEPS = 90

const knackOf = ({ hero }: Run): BellguardKnack | null =>
  hero.knack?.of === "bellguard" ? hero.knack : null

/** How far each of a number of small things in a row is off its middle. */
const inRow = (i: number, count: number) => i - (count - 1) / 2

const createGauge = () => {
  const view = new Container()
  const time = view.addChild(new Graphics())
  const bells = Array.from({ length: MOST_TOLLS }, (_, i) => {
    const { view: bell } = createPart(smallBell)
    bell.position.set(inRow(i, MOST_TOLLS) * 32, -25)
    bell.scale.set(0.95)
    return view.addChild(bell)
  })
  return {
    view,
    draw({ tolls, tollSteps }: BellguardKnack) {
      bells.forEach((bell, i) => {
        const isRinging = i < tolls
        bell.tint = isRinging ? 0xffffff : 0x4a4668
        bell.rotation = isRinging
          ? Math.sin(tollSteps * 0.22 + i) * 0.16 * (tollSteps / TOLL_STEPS)
          : 0
      })
      time.clear()
      if (tolls === 0) return
      time.roundRect(-47, 17, 94, 10, 4).fill(INK)
      time.rect(-44, 20, 88 * (tollSteps / TOLL_STEPS), 4).fill(GOLD[0])
    },
  }
}

export const bellguard: KnackLook = {
  pictures: [smallBell, spark],
  create(sparks) {
    const waves = createBellWaves()
    const glow = createHalo(standing, 34)
    const light = new Container({ children: [glow] })
    light.blendMode = "add"
    const shine = createHalo(standing, 34)
    shine.tint = "#ffb93a"
    const shining = new Container({ children: [shine] })
    shining.blendMode = "add"
    let shines = 0
    const butter = createButter()
    const behind = new Container({
      children: [butter.view, shining, light],
    })
    const tolls = Array.from(
      { length: MOST_TOLLS },
      () => createPart(smallBell).view,
    )
    const glints = Array.from({ length: SPARKS }, () => createPart(spark).view)
    const dazes = Array.from({ length: MOST_STUNNED * SPARKS }, () => {
      const { view } = createPart(spark)
      view.visible = false
      return view
    })
    const reels = Array.from({ length: REELS }, () => {
      const { view } = createPart(smallBell)
      view.tint = "#ffb866"
      view.visible = false
      return view
    })
    /** The foes that were stunned by the bell, until they come to themselves. */
    const dazed = new Set<number>()
    const before = new Container({
      children: [...dazes, ...reels, ...tolls, ...glints],
    })
    const gauge = createGauge()
    /** How far each toll has come out, and where it hangs, a little late. */
    const out = tolls.map(() => 0)
    let hang: PointData | null = null
    let hung: PointData = { x: 0, y: 0 }
    let swing = 0
    let time = 0
    let isStill = false
    /** How much the bell still trembles from a hit that it has kept. */
    let hums = 0

    const show = (event: GameEvent & { type: "knack" }, run: Run) => {
      const { x, y, what } = event
      const { isGrounded, facing } = run.hero
      const floor = isGrounded ? run.hero.y : Infinity
      const [name, much] = what.split(" ")
      switch (name) {
        case "duck":
          if (!run.hero.isGrounded) break
          for (const side of [-1, 1]) {
            const from = { x: x + side * 46, y: run.hero.y - 4 }
            const dust = { colors: DUST, speed: 2, gravity: -0.03 }
            sparks.burst(from, {
              count: 3,
              vx: side * 5,
              size: 13,
              life: 14,
              ...dust,
            })
          }
          break
        case "caught":
          sparks.crack({ x, y }, { reach: 74, colors: PALE })
          break
        case "ring":
          waves.peal({ x, y }, 270, 3, GOLD, floor)
          sparks.glow({ x, y }, 330, "#ffd45a")
          sparks.burst(
            { x, y },
            {
              count: 16,
              colors: PALE,
              vy: -3,
              speed: 15,
              size: 24,
              life: 26,
              inFront: 5,
            },
          )
          break
        case "knocked":
          sparks.crack({ x, y: y - 30 }, { reach: 58, colors: PALE })
          sparks.burst(
            { x, y: y - 20 },
            { count: 12, colors: BRONZE, vy: -6, speed: 8, size: 24 },
          )
          break
        case "bowled":
          sparks.crack({ x, y }, { reach: 66, colors: PALE })
          sparks.burst(
            { x, y },
            { count: 9, colors: PALE, vx: run.hero.vx * 0.5, vy: -5, speed: 7 },
          )
          break
        case "dong":
          for (const vx of [-15, 15]) {
            const dust = { colors: DUST, vy: -2, speed: 5, gravity: -0.03 }
            sparks.burst(
              { x, y },
              { count: 8, vx, size: 20, life: 24, ...dust },
            )
          }
          waves.peal({ x, y: y - 40 }, 170, 1, BRONZE, floor)
          break
        case "mighty": {
          const tolls = Number(much)
          sparks.crack({ x, y }, { reach: 80 + 40 * tolls, colors: PALE })
          sparks.glow({ x, y }, 170 + 110 * tolls, "#ffc62e")
          sparks.burst(
            { x, y },
            {
              count: 12 + 8 * tolls,
              inFront: 6,
              colors: GOLD,
              vx: run.hero.facing * 10,
              vy: -5,
              speed: 9 + 4 * tolls,
              size: 29 + 4 * tolls,
            },
          )
          if (tolls === 2) waves.peal({ x, y }, 240, 2, GOLD, floor)
          if (tolls === 3) waves.peal({ x, y }, 1500, 4, PALE, floor)
          break
        }
        // All of the blow that he had caught, and the whole foe rings with it.
        case "paid":
          waves.peal({ x, y }, 420, 4, EMBER, floor)
          sparks.crack({ x, y }, { reach: 190, colors: PALE })
          sparks.glow({ x, y }, 430, "#ff9a3a")
          sparks.burst(
            { x, y },
            {
              count: 30,
              inFront: 9,
              colors: EMBER,
              vx: facing * 14,
              vy: -6,
              speed: 15,
              size: 36,
              life: 34,
            },
          )
          break
        case "bounced":
          sparks.crack({ x: x - facing * 44, y }, { reach: 60, colors: PALE })
          break
        case "skittled":
          sparks.crack({ x, y }, { reach: 70, colors: PALE })
          sparks.burst(
            { x, y },
            { count: 8, colors: BUTTER, vx: facing * 6, vy: -6, speed: 6 },
          )
          break
        case "kept": {
          const kept = Number(much)
          sparks.crack({ x, y }, { reach: 50 + 14 * kept, colors: PALE })
          hums = 1
          break
        }
        case "rammed":
          sparks.crack({ x: x + facing * 60, y }, { reach: 62, colors: PALE })
          break
        case "crushed":
          sparks.crack({ x, y }, { reach: 120, colors: PALE })
          sparks.glow({ x, y }, 200, "#ffd45a")
          sparks.burst(
            { x, y },
            {
              count: 14,
              colors: BRONZE,
              vx: -facing * 9,
              vy: -5,
              speed: 9,
              size: 26,
            },
          )
          break
        case "broke":
          waves.peal({ x, y }, 200, 2, GOLD, floor)
          sparks.crack({ x, y }, { reach: 130, colors: GOLD })
          sparks.glow({ x, y }, 260, "#ffc62e")
          sparks.burst(
            { x, y },
            {
              count: 20,
              inFront: 5,
              colors: GOLD,
              vx: facing * 12,
              vy: -4,
              speed: 11,
              size: 30,
            },
          )
          break
        case "parried":
          sparks.crack({ x, y }, { reach: 48, colors: PALE })
          sparks.burst({ x, y }, { count: 5, colors: GOLD, speed: 6, size: 15 })
          break
        case "tolled": {
          const spent = Number(much)
          const reach = TOLL_REACH[spent]
          waves.peal({ x, y }, reach, 1 + spent, GOLD, floor)
          sparks.glow({ x, y }, reach * 1.1, "#ffc62e")
          sparks.burst(
            { x, y },
            {
              count: 12 + 8 * spent,
              inFront: 6,
              colors: GOLD,
              vy: -4,
              speed: 12 + 3 * spent,
              size: 24 + 4 * spent,
            },
          )
          break
        }
        case "faded":
          if (hang) sparks.burst(hang, { count: 6, colors: GOLD, speed: 3 })
          break
      }
    }

    return {
      // Sound goes out behind whoever it hits.
      far: waves.view,
      behind,
      before,
      gauge: gauge.view,
      step(run) {
        const knack = knackOf(run)
        for (const event of run.events) {
          if (event.type === "knack") show(event, run)
          if (event.type === "room") {
            waves.clear()
            butter.clear()
            hang = null
            dazed.clear()
          }
        }
        isStill = run.freeze > 0
        if (isStill || !knack) return
        time += 1
        waves.step()
        out.forEach((far, i) => {
          out[i] = mix(far, i < knack.tolls ? 1 : 0, 0.3)
        })
        for (const { id, stunSteps } of run.rooms[run.at].foes) {
          if (stunSteps >= DAZED_FROM) dazed.add(id)
          if (stunSteps === 0) dazed.delete(id)
        }
        const { reeling } = knack
        const reeler = run.rooms[run.at].foes.find(
          ({ id }) => id === reeling?.foe,
        )
        if (reeler && reeling && isReeling(knack, run, reeler)) {
          const left = reeling.until - run.step
          const above = { x: reeler.x, y: reeler.y - reeler.height / 2 }
          if (left % REELS_EVERY === 0)
            waves.peal(above, 150, 1, EMBER, reeler.y)
        }
        const { x, y, vx } = run.hero
        hums *= 0.9
        butter.step(run, knack)
        const isDown = knack.bell === "down"
        // Its rim strikes sparks from the floor.
        if (isDown && run.hero.isGrounded && Math.abs(vx) > SCRAPES_FROM) {
          const from = { x: x + Math.sign(vx) * 30, y: y - 5 }
          sparks.burst(from, {
            count: time % 2 ? 2 : 1,
            colors: GOLD,
            vx: -vx * 0.35,
            vy: -3.5,
            speed: 3,
            size: 15,
            life: 15,
          })
        }
        const target = { x, y: y - TOLLS_ABOVE + (isDown ? 34 : 0) }
        hung = hang ?? target
        hang = {
          x: mix(hung.x, target.x, 0.42),
          y: mix(hung.y, target.y, 0.42),
        }
        const isOwing = knack.owed > 0
        shine.tint = isOwing ? "#ff8a2e" : "#ffb93a"
        shines = isOwing ? 1 : mix(shines, SHINES[knack.tolls], 0.2)
        swing = mix(swing, -vx * 0.035, 0.2)
      },
      draw(run, alpha) {
        const knack = knackOf(run)
        if (!knack) return
        const part = isStill ? 1 : alpha
        const { bell, bellSteps, tollSteps } = knack
        const { x, y } = placeOf(run.hero, alpha)
        waves.draw(isStill ? 0 : alpha)

        // It shines for as long as it would ring, and goes out just then.
        const left = 1 - (bellSteps + part) / RING_WITHIN
        light.visible = bell === "down" && left > 0
        light.position.set(x, y)
        light.scale.set(1.04 + 0.2 * left, 1.1 + 0.16 * left)
        light.alpha = 0.5 + 0.5 * left
        glow.tint = "#ffc62e"
        // One that keeps what hits it shines all along, wider with each hit.
        if (bell === "down" && isUnhurried(run)) {
          const { kept } = knack
          const beat = Math.sin(time * (0.12 + 0.13 * kept)) * 0.05
          const wide = 1.08 + 0.2 * kept + beat + hums * 0.2
          light.visible = true
          light.scale.set(wide, wide * 1.03)
          light.alpha = Math.min(1, 0.45 + 0.2 * kept)
        }
        butter.draw()

        shining.position.set(x, y)
        shining.scale.set(1.12 + Math.sin(time * 0.12) * 0.03)

        const at = hang ?? { x, y }
        const isFading = tollSteps < FADING_STEPS && time % 10 < 4
        shining.alpha = shines * (isFading ? 0.5 : 1)
        tolls.forEach((one, i) => {
          one.visible = out[i] > 0.05
          one.alpha = isFading ? 0.45 : 1
          one.scale.set(TOLL_SIZE * out[i])
          one.rotation = swing + Math.sin(time * 0.2 + i * 1.3) * 0.2
          one.position.set(
            mix(hung.x, at.x, part) +
              inRow(i, Math.max(1, knack.tolls)) * TOLLS_APART * out[i],
            mix(hung.y, at.y, part) +
              Math.abs(inRow(i, Math.max(1, knack.tolls))) * 7 +
              Math.sin(time * 0.09 + i) * 3,
          )
        })
        glints.forEach((one, i) => {
          const turn = time * 0.13 + (i / SPARKS) * Math.PI * 2
          one.visible = bell === "over"
          const depth = Math.sin(turn)
          one.position.set(x + Math.cos(turn) * 50, y - 122 + depth * 12)
          const size = Math.min(1, (OVER_STEPS - bellSteps) / 10)
          one.scale.set((0.72 + depth * 0.2) * Math.max(0, size))
          one.rotation = time * 0.08
        })
        const { foes } = run.rooms[run.at]
        const reeling = foes.find((foe) => isReeling(knack, run, foe))
        reels.forEach((one, i) => {
          one.visible = !!reeling
          if (!reeling) return
          const turn = time * 0.09 + (i / REELS) * Math.PI * 2
          const depth = Math.sin(turn)
          const at = placeOf(reeling, alpha)
          one.position.set(
            at.x + Math.cos(turn) * (reeling.width * 0.45 + 26),
            at.y - reeling.height - 30 + depth * 16,
          )
          const left = (knack.reeling?.until ?? 0) - run.step
          // They come out after the blow, or they would hide how hard it was.
          const size = clamp01(Math.min(REELS_STEPS - left, left) / 10)
          one.scale.set((1.15 + depth * 0.25) * size)
          one.rotation = Math.sin(time * 0.5 + i * 1.7) * 0.5
        })
        const all = foes.filter((foe) => dazed.has(foe.id) && foe !== reeling)
        dazes.forEach((one, i) => {
          const foe = all[Math.floor(i / SPARKS)]
          one.visible = !!foe
          if (!foe) return
          const turn =
            time * 0.13 + foe.id + ((i % SPARKS) / SPARKS) * Math.PI * 2
          const depth = Math.sin(turn)
          const at = placeOf(foe, alpha)
          one.position.set(
            at.x + Math.cos(turn) * (foe.width * 0.35 + 12),
            at.y - foe.height - 24 + depth * 9,
          )
          one.scale.set((1.05 + depth * 0.2) * Math.min(1, foe.stunSteps / 8))
          one.rotation = time * 0.08
        })
        gauge.draw(knack)
      },
    }
  },
}
