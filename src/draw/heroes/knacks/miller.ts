import { Container } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import {
  BOOM_FORCE,
  BOOM_REACH,
  CLOUD_STEPS,
  THIN_STEPS,
} from "@/src/sim/flour"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import type { Run } from "@/src/sim/state"
import { heftOf, stoneAt, THUMP_REACH } from "@/src/sim/stone"
import { placeOf } from "../../between"
import { createBlooms } from "../../flour/bloom"
import { createClouds } from "../../flour/clouds"
import { createDust } from "../../flour/dust"
import { createGauge, gaugePictures } from "../../flour/gauge"
import { cloudGlass } from "../../flour/glass"
import { createOmens } from "../../flour/omens"
import { createPromise } from "../../flour/promise"
import { createWake } from "../../flour/wake"
import { createRings } from "../../glass/rings"
import { createShards } from "../../glass/shards"
import type { KnackLook } from "./look"

const FLOUR = ["#fff6e2", "#f3dfc4", "#e4e6f2"]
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
  ],
  create() {
    const clouds = createClouds()
    const omens = createOmens()
    const wake = createWake()
    const promise = createPromise()
    const blooms = createBlooms()
    const dust = createDust()
    const rings = createRings()
    const shards = createShards()
    /** What flies up behind him. */
    const grit = createShards()
    const gauge = createGauge()
    let time = 0
    let isStill = false

    const show = (event: Extract<GameEvent, { type: "knack" }>, run: Run) => {
      const { x, y, what, force } = event
      switch (what) {
        case "throw":
          shards.burst(
            { x: x + run.hero.facing * 30, y: y - 74 },
            {
              count: 9,
              colors: FLOUR,
              vx: run.hero.facing * 6,
              vy: -2,
              speed: 5,
              size: 8,
              gravity: 0.05,
              life: 24,
            },
          )
          break
        case "kindle":
          shards.star(event, 62)
          rings.glow(event, 130, "#a87f30")
          shards.burst(event, {
            count: 7,
            colors: SPARKS,
            speed: 9,
            size: 7,
            gravity: 0.1,
            life: 18,
          })
          break
        case "boom":
          blooms.open(x, y, (BOOM_REACH * force) / BOOM_FORCE)
          rings.glow(event, (330 * force) / BOOM_FORCE, "#a07848")
          shards.burst(event, {
            count: 16,
            colors: [...FLOUR, "#ffd98a"],
            vy: -2,
            speed: 13,
            size: 13,
            gravity: 0.06,
            life: 40,
            headStart: 4,
          })
          break
        case "haul": {
          const at = { x: x + run.hero.facing * 190, y: y - 74 }
          shards.star(at, 60)
          shards.burst(at, {
            count: 14,
            colors: SPARKS,
            vx: run.hero.facing * 12,
            vy: -3,
            speed: 8,
            size: 11,
            life: 22,
          })
          break
        }
        case "thump":
          dust.skirt(x, y, THUMP_REACH)
          shards.burst(event, {
            count: 12,
            colors: SPARKS,
            vy: -7,
            speed: 10,
            size: 10,
          })
          break
      }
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
      grit.burst(
        { x, y: hero.y - 4 },
        {
          count: 1 + Math.round(heft * 3),
          colors: SPARKS,
          vx: way * (5 + heft * 7),
          vy: -3 - heft * 3,
          speed: 4,
          size: 6 + heft * 6,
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
        shards.burst(at, {
          count: 1,
          colors: FLOUR,
          vy: 1,
          speed: 1,
          size: 6,
          gravity: 0.04,
          life: 40,
        })
      }
    }

    return {
      far: clouds.far,
      behind: new Container({
        children: [
          clouds.near,
          blooms.view,
          omens.view,
          promise.view,
          wake.view,
          dust.view,
          grit.view,
        ],
      }),
      before: new Container({
        children: [rings.view, shards.view],
      }),
      gauge: gauge.view,
      step(run) {
        const { knack } = run.hero
        if (knack?.of !== "miller") return
        for (const event of run.events) {
          if (event.type === "knack") show(event, run)
          if (event.type === "room") {
            blooms.clear()
            rings.clear()
            dust.clear()
            shards.clear()
            grit.clear()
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
        promise.step(run)
        wake.step(run.hero, knack.turning)
        spray(run, knack)
        shed(knack)
        dust.step()
        blooms.step()
        rings.step()
        shards.step(run.rooms[run.at].grid)
        grit.step(run.rooms[run.at].grid)
      },
      draw(run, alpha) {
        const { knack } = run.hero
        if (knack?.of !== "miller") return
        const now = isStill ? 0 : alpha
        // Clouds stay where they are while a blow holds all else.
        clouds.draw(knack.clouds, run.freeze > 0 ? 1 : alpha, time)
        omens.draw()
        const { x, y } = placeOf(run.hero, now)
        promise.draw(run, x, y)
        wake.draw()
        blooms.draw(now)
        rings.draw(now)
        dust.draw(now)
        shards.draw(now)
        grit.draw(now)
        gauge.draw(knack)
      },
    }
  },
}
