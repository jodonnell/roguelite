import { Container, Graphics } from "pixi.js"
import {
  FRINGE,
  POST_HALF,
  SPIN_STEPS,
  VANE_HALF,
  VANE_HIGH,
  vaneWind,
} from "@/src/sim/furniture/oldVane"
import { drawGale } from "../grounds/gale"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const RUST = ["#c8824a", "#b87442", "#d89458"]
const COPPER = ["#4fae9c", "#439e8e", "#62c0ac"]
const GOLD = ["#ffc64a", "#f0ac34", "#ffd878"]
const IRON = ["#5a5c88", "#50527c", "#666894"]
const RAGS = [
  ["#7a9ee0", "#6a8ed2"],
  ["#f2e2b8", "#e4d2a2"],
  ["#8a72c4", "#7a62b4"],
]
const DARK = ["#2a1e48"]

/** 0, 0 is its foot. */
const post = cutGlass((cut) => {
  cut(
    [-POST_HALF, 0, -POST_HALF + 13, -40, POST_HALF - 13, -40, POST_HALF, 0],
    {
      colors: IRON,
      light: 0.75,
      cut: strips(0, 22),
      lead: 6,
    },
  )
  cut(limb([0, -38, 0, -VANE_HIGH], [14, 10]), {
    colors: IRON,
    light: 0.8,
    cut: strips(Math.PI / 2, 34),
    lead: 6,
  })
  cut(ellipse(0, -74, 24, 19, 18), {
    colors: GOLD,
    light: 0.95,
    cut: fan(0, -74, 8),
    lead: 5,
  })
})

/** Its arms, seen from the side, with the cock on top. The post goes up to 0, 0. */
const arms = cutGlass((cut) => {
  cut(box(-VANE_HALF, 0, VANE_HALF * 2, 17), {
    colors: RUST,
    light: 0.88,
    cut: strips(0, 50),
    lead: 6,
  })
  // An arrow at one end, and what the wind took hold of at the other
  cut(
    [VANE_HALF, 8, VANE_HALF - 48, -20, VANE_HALF - 34, 8, VANE_HALF - 48, 38],
    {
      colors: GOLD,
      light: 0.95,
      lead: 5,
    },
  )
  for (const [side, x] of [
    [-1, 262],
    [-1, 190],
    [-1, 118],
    [1, 118],
    [1, 190],
  ]) {
    const [from, long] = [side * x, FRINGE - (x % 5) * 6]
    cut(
      [
        from - 23,
        15,
        from + 23,
        15,
        from + 17,
        long * 0.6,
        from + 25,
        long,
        from,
        long * 0.84,
        from - 21,
        long,
        from - 16,
        long * 0.5,
      ],
      {
        colors: RAGS[((x / 2) % 3) | 0],
        light: 0.74,
        cut: strips(Math.PI / 2, 30),
        lead: 5,
      },
    )
  }
  // The cock: a tail like a wave, and a chest that he is proud of
  cut(limb([-16, -42, -46, -62, -62, -96, -44, -116], [15, 19, 14, 4]), {
    colors: COPPER,
    light: 0.85,
    cut: fan(-20, -40, 11, [34, 62]),
    lead: 5,
  })
  cut(
    [
      -34, -46, -20, -20, 6, -12, 32, -26, 38, -52, 30, -80, 14, -84, 2, -58,
      -18, -54,
    ],
    {
      colors: COPPER,
      light: 0.95,
      isSoft: true,
      cut: strips(0.7, 21),
      lead: 6,
    },
  )
  cut([32, -84, 58, -74, 34, -66], { colors: GOLD, light: 0.95, lead: 3.5 })
  cut(limb([10, -88, 16, -102, 24, -92, 32, -100, 34, -84], [5, 5, 5, 5, 4]), {
    colors: GOLD,
    light: 0.95,
    lead: 3.5,
  })
  cut(ellipse(25, -78, 3.6, 4, 10), { colors: DARK, light: 0.3, lead: 1 })
  cut(limb([2, -14, 2, 2], [5]), { colors: GOLD, light: 0.8, lead: 3 })
})

export const oldVane: FurnitureLook = dimmed({
  glasses: [post, arms],
  create(piece) {
    const { homeX, homeY } = piece
    const stand = createPart(post).view
    stand.position.set(homeX, homeY)
    const vane = createPart(arms).view
    vane.position.set(homeX, homeY - VANE_HIGH)
    const air = new Graphics()
    let was = piece.turn
    let now = piece.turn
    let creaks = 0
    return {
      view: new Container({ children: [vane, stand] }),
      front: air,
      trembling: [stand],
      told({ what }) {
        if (what === "sticks") creaks = 1
      },
      step() {
        was = now
        now = piece.turn
        creaks *= 0.93
      },
      draw(run, alpha) {
        air.clear()
        const wind = vaneWind(piece)
        if (wind !== 0) {
          const from = { x: homeX, y: homeY - VANE_HIGH, wind }
          drawGale(air, from, run.rooms[run.at].grid, run.step + alpha)
        }
        const wide = Math.cos(was + (now - was) * alpha)
        const least = 0.04 * (wide < 0 ? -1 : 1)
        vane.scale.x = Math.abs(wide) < 0.04 ? least : wide
        const isFast = piece.state === "spins" && piece.steps < SPIN_STEPS
        vane.rotation =
          Math.sin(piece.steps * 0.5) * (isFast ? 0.025 : creaks * 0.03)
      },
      lights: () =>
        piece.state === ""
          ? lightOf(piece, homeX, homeY - VANE_HIGH / 2, false)
          : [],
    }
  },
})
