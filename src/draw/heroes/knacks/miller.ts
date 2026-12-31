import { Container } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { BOOM_FORCE, BOOM_REACH } from "@/src/sim/flour"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import type { Run } from "@/src/sim/state"
import { heftOf, stoneAt } from "@/src/sim/stone"
import { createBlooms } from "../../flour/bloom"
import { createClouds } from "../../flour/clouds"
import { createGauge, gaugePictures } from "../../flour/gauge"
import { cloudGlass } from "../../flour/glass"
import { createOmens } from "../../flour/omens"
import { createWake } from "../../flour/wake"
import { createRings } from "../../glass/rings"
import { createShards } from "../../glass/shards"
import type { KnackLook } from "./look"

const FLOUR = ["#fff6e2", "#f3dfc4", "#e4e6f2"]
const SPARKS = ["#fff6c8", "#ffd45a", "#ffffff"]
const DUST = ["#efe0c8", "#c9b9d8"]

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
    const blooms = createBlooms()
    const rings = createRings()
    const shards = createShards()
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
          shards.star(event, 34)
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
        case "haul":
          rings.ring(
            { x: x + run.hero.facing * 100, y: y - 70 },
            60 + force * 90,
            SPARKS,
          )
          break
        case "thump":
          rings.ring(event, 80 + force * 60, SPARKS)
          shards.burst(event, {
            count: 14,
            colors: DUST,
            vy: -5,
            speed: 11,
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
      const { x } = stoneAt(hero, turning.angle).stone
      // They fly off the way that the stone goes over the ground.
      const way =
        turning.hauled === null
          ? -hero.facing * turning.spin
          : -Math.sign(hero.vx)
      shards.burst(
        { x, y: hero.y - 4 },
        {
          count: 1 + Math.round(heft * 3),
          colors: SPARKS,
          vx: way * (5 + heft * 7),
          vy: -3 - heft * 3,
          speed: 4,
          size: 5 + heft * 4,
          gravity: 0.35,
          life: 16,
        },
      )
    }

    return {
      far: clouds.far,
      behind: new Container({ children: [clouds.near, wake.view] }),
      before: new Container({
        children: [omens.view, blooms.view, rings.view, shards.view],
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
            shards.clear()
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
        wake.step(run.hero, knack.turning)
        spray(run, knack)
        blooms.step()
        rings.step()
        shards.step(run.rooms[run.at].grid)
      },
      draw(run, alpha) {
        const { knack } = run.hero
        if (knack?.of !== "miller") return
        const now = isStill ? 0 : alpha
        // Clouds stay where they are while a blow holds all else.
        clouds.draw(knack.clouds, run.freeze > 0 ? 1 : alpha, time)
        omens.draw()
        wake.draw()
        blooms.draw(now)
        rings.draw(now)
        shards.draw(now)
        gauge.draw(knack)
      },
    }
  },
}
