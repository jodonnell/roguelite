import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container, Graphics } from "pixi.js"
import { WAKES_STEPS } from "@/src/sim/furniture/doorman"
import { WAY_ROWS } from "@/src/sim/furniture/plug"
import { CELL } from "@/src/sim/grid"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"

const W = CELL
const H = WAY_ROWS * CELL
const OAK = ["#7a5ab0", "#6c50a4", "#8866bc", "#7452a8"]
const BRASS = ["#e8b04a", "#d89c3a", "#f0c060"]
const DARK = ["#1b1238"]
const CAP = ["#4fa8b8", "#429aac", "#62b8c4"]

/** The door he is, standing on 0, 0, with a face in it. */
const slab = cutGlass((cut) => {
  cut(box(-W + 4, -H + 2, W * 2 - 8, H - 3), {
    colors: OAK,
    light: 0.62,
    cut: strips(0, 28),
    lead: 7,
  })
  for (const y of [-H + 12, -34]) {
    cut(box(-W + 4, y, W * 2 - 8, 18), {
      colors: BRASS,
      light: 0.62,
      cut: strips(0, 38),
      lead: 5,
    })
  }
  // Cheeks, and a moustache that is brushed every day
  cut(ellipse(0, -92, 48, 40, 26), {
    colors: ["#a884d8", "#9a78cc", "#b490e0"],
    light: 0.74,
    cut: fan(0, -92, 7),
  })
})
const nose = cutGlass((cut) => {
  cut(ellipse(0, 0, 17, 19, 18), {
    colors: BRASS,
    light: 0.98,
    cut: fan(0, 0, 5),
  })
})
/** The knocker, which hangs from his nose. */
const ring = cutGlass((cut) => {
  cut(limb([-9, 4, -24, 20, -18, 42, 0, 50, 18, 42, 24, 20, 9, 4], [5]), {
    colors: ["#ffd564", "#f0b840"],
    light: 0.95,
    cut: strips(0.4, 18),
    lead: 4,
  })
})
const lids = cutGlass((cut) => {
  for (const x of [-22, 22]) {
    cut(ellipse(x, -112, 15, 13, 16), {
      colors: ["#8c68c0"],
      light: 0.7,
      lead: 4,
    })
    cut(limb([x - 13, -110, x, -103, x + 13, -110], [2, 4, 2]), {
      colors: DARK,
      light: 0.3,
      lead: 2,
    })
  }
})
const eyes = cutGlass((cut) => {
  for (const x of [-22, 22]) {
    cut(ellipse(x, -112, 16, 17, 18), {
      colors: [EYE_LIGHT],
      light: 1.3,
      lead: 4,
    })
  }
})
const pupils = cutGlass((cut) => {
  for (const x of [-22, 22]) {
    cut(ellipse(x, -112, 7, 8, 12), { colors: DARK, light: 0.3, lead: 1 })
  }
})
const moustache = cutGlass((cut) => {
  for (const side of [-1, 1]) {
    cut(
      [
        0,
        -66,
        side * 22,
        -76,
        side * 46,
        -66,
        side * 58,
        -80,
        side * 50,
        -50,
        side * 24,
        -48,
      ],
      {
        colors: ["#efe6ff", "#d8c8f4"],
        light: 0.9,
        isSoft: true,
        cut: strips(0, 20),
        lead: 4,
      },
    )
  }
})
/** His nightcap, which hangs from the lintel, from its brim at 0, 0. */
const cap = cutGlass((cut) => {
  cut([-44, 0, -36, -34, 0, -52, 40, -44, 78, -14, 84, 18, 60, 0, 40, -4], {
    colors: CAP,
    light: 0.8,
    isSoft: true,
    cut: strips(0.3, 26),
    lead: 5,
  })
  cut(ellipse(82, 24, 13, 13, 14), {
    colors: ["#fff0c4"],
    light: 1,
    lead: 4,
  })
  cut(box(-48, -8, 96, 16), {
    colors: ["#fff0c4", "#f4e0a8"],
    light: 0.9,
    cut: strips(0, 24),
    lead: 5,
  })
})
const bubble = cutGlass((cut) => {
  cut(ellipse(0, 0, 20, 20, 18), {
    colors: ["#a8dcf4", "#c4ecfa"],
    light: 0.8,
    cut: fan(-4, -4, 4),
    lead: 3,
  })
})

const NOSE_AT = -86

/** A door that sleeps standing up. He is drawn up into the wall when he lets one by. */
export const doorman: FurnitureLook = withEyes({
  glasses: [slab, nose, ring, lids, eyes, pupils, moustache, cap, bubble],
  create(piece) {
    const part = (glass: typeof slab) => createPart(glass).view
    const parts = {
      lids: part(lids),
      eyes: part(eyes),
      pupils: part(pupils),
      ring: part(ring),
      nose: part(nose),
      moustache: part(moustache),
      cap: part(cap),
      bubble: part(bubble),
    }
    parts.nose.position.set(0, NOSE_AT)
    parts.ring.position.set(0, NOSE_AT)
    parts.cap.position.set(-6, -H + 40)
    const door = new Container({
      children: [
        part(slab),
        parts.lids,
        parts.eyes,
        parts.pupils,
        parts.moustache,
        parts.ring,
        parts.nose,
        parts.cap,
        parts.bubble,
      ],
    })
    // Nothing of him is seen above the way that he was in.
    const mask = new Graphics()
      .rect(-W - 40, -H, W * 2 + 80, H + 4)
      .fill("#ffffff")
    const inside = new Container({ children: [mask, door] })
    inside.mask = mask
    inside.position.set(piece.x, piece.y)
    let time = 0
    let shake = 0
    let up = piece.state === "open" ? 1 : 0
    return {
      view: inside,
      step() {
        time += 1
        shake *= 0.9
        const isOpen = piece.state === "open"
        up += ((isOpen ? 1 : 0) - up) * 0.09
      },
      told({ what }) {
        if (what === "grumbles") shake = 1
      },
      draw({ hero }) {
        const isAsleep = piece.state === "sleeps" || piece.state === ""
        const part = piece.state === "wakes" ? piece.steps / WAKES_STEPS : 0
        const breath = Math.sin(time / 26)
        door.visible = up < 0.995
        // He stretches first, and then he goes.
        const stretch = Math.sin(Math.min(1, part * 1.6) * Math.PI) * 0.06
        door.scale.set(1 - stretch * 0.5, 1 + stretch + breath * 0.004)
        door.position.set(Math.sin(time * 1.3) * shake * 5, -up * (H + 20))
        const isAwake = !isAsleep && (part > 0.3 || piece.state === "open")
        parts.lids.visible = !isAwake
        parts.eyes.visible = isAwake
        parts.pupils.visible = isAwake
        parts.pupils.position.set(
          Math.max(-6, Math.min(6, (hero.x - piece.x) / 40)),
          3,
        )
        parts.ring.rotation = breath * 0.05 + Math.sin(time * 0.7) * shake * 0.5
        parts.moustache.y = breath * 1.5 - part * 4
        parts.cap.rotation = breath * 0.02 - up * 0.3
        // What he blows out of his nose when he sleeps.
        const blown = (time % 104) / 104
        parts.bubble.visible = isAsleep && blown < 0.86
        parts.bubble.scale.set(0.25 + Math.sin(blown * 1.8) * 1.05)
        parts.bubble.position.set(-24 - blown * 12, NOSE_AT + 6 - blown * 12)
      },
    }
  },
})
