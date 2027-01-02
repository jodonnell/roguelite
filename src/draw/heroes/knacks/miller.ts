import { Container } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import {
  BOOM_FORCE,
  BOOM_REACH,
  CLOUD_STEPS,
  THIN_STEPS,
} from "@/src/sim/flour"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import { QUAKE_REACH } from "@/src/sim/juggernaut"
import type { Run } from "@/src/sim/state"
import { heftOf, stoneAt, THUMP_REACH } from "@/src/sim/stone"
import { placeOf } from "../../between"
import { createBlooms } from "../../flour/bloom"
import { createClouds } from "../../flour/clouds"
import { createDust } from "../../flour/dust"
import { createExtras } from "../../flour/extras"
import { createGauge, gaugePictures } from "../../flour/gauge"
import { cloudGlass } from "../../flour/glass"
import { createOmens } from "../../flour/omens"
import { createPromise } from "../../flour/promise"
import { createSails, sailPictures } from "../../flour/sails"
import { createWake } from "../../flour/wake"
import { createWheel } from "../../flour/wheel"
import { createPaling } from "../../heap"
import { hasSneezed } from "../sneeze"
import type { KnackLook } from "./look"

const FLOUR = ["#fff6e2", "#f3dfc4", "#e4e6f2"]
const STONES = ["#a9b6c4", "#bcc8d4", "#7f8c9c"]
const SPARKS = ["#fff6c8", "#ffd45a", "#ffffff"]

/** Whether the stone runs along the ground just now, and strikes sparks there. */
const isGrinding = (run: Run, { turning }: MillerKnack) =>
  turning !== null &&
  run.hero.isGrounded &&
  (turning.hauled !== null
    ? turning.hauled > 5 && Math.abs(run.hero.vx) > 2
    : Math.sin(turning.angle) > 0.55)

export const miller: KnackLook = {
  pictures: [
    ...cloudGlass.flatMap(({ milk, ember }) => [milk, ember]),
    ...gaugePictures,
    ...sailPictures,
  ],
  create(sparks) {
    const clouds = createClouds()
    const extras = createExtras()
    const sails = createSails()
    const omens = createOmens()
    const wake = createWake()
    const promise = createPromise()
    const blooms = createBlooms()
    const dust = createDust()
    const gauge = createGauge()
    const wheel = createWheel()
    const paling = createPaling()
    let time = 0
    let isStill = false

    const show = (event: Extract<GameEvent, { type: "knack" }>, run: Run) => {
      const { x, y, what, force } = event
      switch (what) {
        case "throw":
          sparks.burst(
            { x: x + run.hero.facing * 30, y: y - 74 },
            {
              count: 9,
              colors: FLOUR,
              vx: run.hero.facing * 6,
              vy: -2,
              speed: 5,
              size: 18,
              gravity: 0.05,
              life: 24,
            },
          )
          break
        case "waft": {
          // A fan of wind behind the cloud that it sends off.
          const { facing } = run.hero
          for (let i = 0; i < 6; i += 1) {
            const up = (i - 2.5) * 21 + (Math.random() - 0.5) * 16
            const late = i % 2
            dust.puff({
              x: x - facing * (112 + late * 34 - up ** 2 * 0.016),
              y: y + up,
              vx: facing * (24 - late * 7),
              vy: -up * 0.05,
              size: 10 + (i % 3) * 6,
              life: 16 + late * 7,
            })
          }
          break
        }
        case "kindle":
          sparks.crack(event, { reach: 62, colors: SPARKS })
          sparks.glow(event, 130, "#a87f30")
          sparks.burst(event, {
            count: 7,
            colors: SPARKS,
            speed: 9,
            size: 15,
            gravity: 0.1,
            life: 18,
          })
          break
        case "boom":
          blooms.open(x, y, (BOOM_REACH * force) / BOOM_FORCE)
          sparks.glow(event, (330 * force) / BOOM_FORCE, "#a07848")
          sparks.burst(event, {
            count: 16,
            inFront: 5,
            colors: [...FLOUR, "#ffd98a"],
            vy: -2,
            speed: 13,
            size: 29,
            gravity: 0.06,
            life: 40,
            headStart: 4,
          })
          break
        case "haul": {
          const at = { x: x + run.hero.facing * 190, y: y - 74 }
          sparks.crack(at, { reach: 60, colors: SPARKS })
          sparks.burst(at, {
            count: 14,
            colors: SPARKS,
            vx: run.hero.facing * 12,
            vy: -3,
            speed: 8,
            size: 24,
            life: 22,
          })
          break
        }
        case "wound":
        case "full": {
          // Where the stone is: over his head, behind him, or under him as he rolls.
          const isFull = what === "full"
          const { facing, move } = run.hero
          const isUnder = move === "dash"
          const at = isUnder
            ? { x: x + facing * 4, y: y - 44 }
            : isFull
              ? { x: x - facing * 82, y: y - 32 }
              : { x: x - facing * 70, y: y - 95 }
          sparks.crack(at, { reach: isFull ? 84 : 46, colors: SPARKS })
          sparks.glow(at, isFull ? 170 : 90, "#a87f30")
          if (isFull && !isUnder) dust.skirt(x, y, 90)
          break
        }
        case "braced": {
          // The flour is knocked out of him, and the hit is in the stone.
          const at = { x: x - run.hero.facing * 82, y: y - 32 }
          sparks.crack(at, { reach: 120, colors: SPARKS })
          sparks.glow(at, 260, "#c8963a")
          dust.skirt(x, y, 130)
          for (let i = 0; i < 8; i += 1) {
            const turn = (i / 8) * Math.PI * 2
            dust.puff({
              x: x + Math.cos(turn) * 34,
              y: y - 56 + Math.sin(turn) * 40,
              vx: Math.cos(turn) * 9,
              vy: Math.sin(turn) * 7 - 1,
              size: 17 + (i % 3) * 5,
              life: 22 + (i % 2) * 8,
            })
          }
          break
        }
        case "backfires":
          // White all over the face of a lord, and stars round its head.
          sparks.crack(event, { reach: 170, colors: SPARKS })
          sparks.glow(event, 300, "#ffe2a0")
          for (let i = 0; i < 12; i += 1) {
            const turn = (i / 12) * Math.PI * 2
            dust.puff({
              x: x + Math.cos(turn) * 50,
              y: y + Math.sin(turn) * 40,
              vx: Math.cos(turn) * 13,
              vy: Math.sin(turn) * 10 - 2,
              size: 24 + (i % 3) * 8,
              life: 30 + (i % 2) * 12,
            })
          }
          break
        case "quake":
          dust.skirt(run.hero.x, y, QUAKE_REACH)
          sparks.crack({ x, y: y - 12 }, { reach: 150, colors: SPARKS })
          sparks.burst(event, {
            count: 22,
            inFront: 6,
            colors: STONES,
            vy: -11,
            speed: 11,
            size: 26,
            gravity: 0.6,
            life: 38,
          })
          break
        case "crash": {
          const at = { x: x + run.hero.facing * 40, y: y - 50 }
          sparks.crack(at, { reach: 70, colors: SPARKS })
          sparks.burst(at, {
            count: 10,
            colors: STONES,
            vx: -run.hero.facing * 6,
            vy: -5,
            speed: 6,
            size: 20,
            gravity: 0.5,
            life: 26,
          })
          break
        }
        case "bowled":
          sparks.crack(event, { reach: 80, colors: SPARKS })
          break
        case "thump":
          dust.skirt(x, y, THUMP_REACH)
          sparks.burst(event, {
            count: 12,
            colors: SPARKS,
            vy: -7,
            speed: 10,
            size: 22,
          })
          break
      }
    }

    /** What there is in the beard of a miller comes out with a sneeze. */
    const clearBeard = ({ hero: { x, y, facing } }: Run) => {
      for (let i = 0; i < 7; i += 1) {
        const up = Math.random() - 0.5
        dust.puff({
          x: x + facing * (44 + (i % 3) * 8),
          y: y - 78 + up * 26,
          vx: facing * (5 + i * 2.6),
          vy: up * 7,
          size: 16 - Math.abs(i - 3) * 2.5,
          life: 24 + i * 3,
        })
      }
      sparks.burst(
        { x: x + facing * 44, y: y - 78 },
        {
          count: 9,
          colors: FLOUR,
          vx: facing * 8,
          speed: 5,
          size: 12,
          gravity: 0.08,
          life: 34,
        },
      )
    }

    /** Pepper flies out of whoever has sneezed. */
    const sneeze = (at: Readonly<{ x: number; y: number }>) => {
      sparks.crack(at, { reach: 58, colors: SPARKS })
      sparks.burst(at, {
        count: 16,
        inFront: 10,
        colors: ["#d88a4c", "#6a4058", "#fff6e2"],
        vy: -5,
        speed: 11,
        size: 17,
        gravity: 0.3,
        life: 30,
      })
    }

    const spray = (run: Run, knack: MillerKnack) => {
      const { turning } = knack
      if (!turning || !isGrinding(run, knack)) return
      const { hero } = run
      const heft = heftOf(turning)
      const { x } = stoneAt(hero, turning).stone
      // They fly off the way that the stone goes over the ground.
      const way =
        turning.hauled === null
          ? -hero.facing * turning.spin
          : -Math.sign(hero.vx)
      sparks.burst(
        { x, y: hero.y - 4 },
        {
          count: 1 + Math.round(heft * 3),
          inFront: 0,
          colors: SPARKS,
          vx: way * (5 + heft * 7),
          vy: -3 - heft * 3,
          speed: 4,
          size: 13 + heft * 13,
          gravity: 0.35,
          life: 18,
        },
      )
      // A heavy one also stirs up the dust.
      if (heft < 0.4 || time % 3 !== 0) return
      dust.puff({
        x,
        y: hero.y - 10,
        vx: way * 3,
        vy: -1.5,
        size: 10 + heft * 14,
        life: 20,
      })
    }

    /** Dust behind the stone as he rolls, and behind whoever he has thrown. */
    const trail = ({ hero }: Run, { hurled }: MillerKnack) => {
      const isDusty = hero.isGrounded && Math.abs(hero.vx) > 5
      if (wheel.view.visible && isDusty && time % 3 === 0) {
        const at = { x: hero.x - hero.facing * 34, y: hero.y - 10 }
        dust.puff({ ...at, vx: -hero.vx / 6, vy: -1.5, size: 15, life: 20 })
      }
      for (const { x, y, vx, height } of time % 2 === 0 ? hurled : []) {
        const at = { x: x - vx, y: y - height / 2 }
        dust.puff({ ...at, vx: vx / 5, vy: -0.5, size: 18, life: 14 })
      }
    }

    /** A cloud trails after itself as it flies, and falls as it gets thin. */
    const shed = ({ clouds: all }: MillerKnack) => {
      for (const { x, y, vx, vy, reach, age, id } of all) {
        const isFlying = age < 12 && Math.hypot(vx, vy) > 4
        if (isFlying && age % 2 === 0) {
          const back = { x: x - vx * 2.5, y: y - vy * 2.5 }
          dust.puff({ ...back, vx: vx / 4, vy: vy / 4, size: 17, life: 15 })
        }
        const isThin = age > CLOUD_STEPS - THIN_STEPS * 2
        if ((age + id * 7) % (isThin ? 3 : 26) !== 0) continue
        const at = {
          x: x + (Math.random() - 0.5) * reach * 1.4,
          y: y + reach * 0.5,
        }
        sparks.burst(at, {
          count: 1,
          colors: FLOUR,
          vy: 1,
          speed: 1,
          size: 13,
          gravity: 0.04,
          life: 40,
        })
      }
    }

    return {
      // The boom too: whoever stands in it is seen before it, as a dark shape in a light.
      far: new Container({ children: [clouds.far, blooms.view] }),
      behind: new Container({
        children: [
          clouds.near,
          extras.view,
          omens.view,
          promise.view,
          wake.view,
          dust.view,
          sails.view,
        ],
      }),
      before: new Container({ children: [wheel.view] }),
      gauge: gauge.view,
      step(run) {
        const { knack } = run.hero
        if (knack?.of !== "miller") return
        for (const event of run.events) {
          if (event.type === "knack") show(event, run)
          if (event.type === "find" && event.find === "wrongMill") sneeze(event)
          if (event.type === "room") {
            blooms.clear()
            dust.clear()
          }
        }
        omens.step(run)
        isStill = run.freeze > 0
        gauge.step(
          knack,
          run.events.some((e) => e.type === "knack" && e.what === "empty"),
        )
        if (isStill) return
        time += 1
        if (hasSneezed()) clearBeard(run)
        promise.step(run)
        wake.step(run.hero, knack.turning)
        const { move } = run.hero
        sails.step(run, knack)
        wheel.step(run.hero, move === "dash" && run.stats.ownDash === "miller")
        trail(run, knack)
        spray(run, knack)
        shed(knack)
        dust.step()
        blooms.step()
      },
      draw(run, alpha) {
        const { knack } = run.hero
        if (knack?.of !== "miller") return
        const now = isStill ? 0 : alpha
        // Clouds stay where they are while a blow holds all else.
        clouds.draw(knack.clouds, run.freeze > 0 ? 1 : alpha, time, (cloud) =>
          paling(run, cloud, cloud),
        )
        // Both hang there for long, so they are dusk. Dough is warmer than flour.
        const tint = run.finds.has.includes("clingingDough")
          ? "#b3987e"
          : "#a89fb6"
        clouds.far.tint = tint
        clouds.near.tint = tint
        extras.draw(run, knack.clouds, run.freeze > 0 ? 1 : alpha, time)
        omens.draw()
        const { x, y } = placeOf(run.hero, now)
        promise.draw(run, x, y)
        wake.draw()
        sails.draw(x, y, run.hero.facing)
        wheel.draw(x, y, run.hero.facing)
        blooms.draw(now)
        dust.draw(now)
        gauge.draw(knack)
      },
    }
  },
}
