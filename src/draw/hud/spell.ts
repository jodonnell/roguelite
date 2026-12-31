import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { aimsNow, castsIn, castsOf } from "@/src/sim/conjure"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { isGiven } from "@/src/sim/tricks/pages"
import { drawArc } from "../glass/arcs"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { keysOf } from "../pages/keys"
import { spellLooks } from "../spells"

type SpellSign = Readonly<{
  view: Container
  draw: (run: Run, device: Device, seconds: number) => void
}>

/** The one in the pocket is smaller, and lies at the edge of the other. */
const POCKET = { x: 40, y: 44, radius: 23, picture: 0.4 }
/** Where the mirror of Take It Back cracks, more with each cast. */
const CRACKS = [
  [-20, -34, -6, -16, -12, 0, 4, 14],
  [22, -28, 8, -14, 18, 2, 6, 10, 10, 26],
  [-26, 6, -8, -6, 6, -10, 26, -8],
]

/** How far it reaches from its middle. */
export const SIGN_REACH = 54
/** How large the picture in it is. */
const PICTURE = 0.86
const PANES = 8
const TOP = -Math.PI / 2
const EMPTY = "#352d52"
const FADED = 0x6f688c
/** So small a picture has to be brighter, to be made out at all. */
const FADED_SMALL = 0xaaa4c4

/**
 * The spell that the hero has found, in a round window. A ring of panes around it
 * fills with each hit, and it is lit when it can be cast.
 */
export const createSpellSign = (): SpellSign => {
  const back = new Graphics()
  const ring = new Graphics()
  const picture = new Container({ scale: PICTURE })
  const cracks = new Graphics()
  const pocket = new Container({ x: POCKET.x, y: POCKET.y })
  const pocketed = new Graphics()
  const second = new Container({ scale: POCKET.picture })
  pocket.addChild(pocketed, second)
  const caps = new Container({ x: SIGN_REACH + 14 })
  const view = new Container({
    children: [back, ring, picture, cracks, pocket, caps],
    visible: false,
  })
  let shown = ""
  let shownCaps: Device | null = null
  let time = 0
  /** It jumps when it is ready, and when it is cast. */
  let jump = 0
  let before = 0

  const show = (into: Container, name: SpellName) => {
    for (const child of into.removeChildren()) child.destroy()
    into.addChild(createPart(spellLooks[name].emblem).view)
  }

  let shownPocket = ""
  /** A small window with the other spell, full to where it was fought for. */
  const drawPocket = ({ pocket: held }: Run) => {
    pocket.visible = held !== null
    if (!held) {
      shownPocket = ""
      return
    }
    if (shownPocket !== held.name) {
      shownPocket = held.name
      show(second, held.name)
    }
    const part = Math.min(1, castsIn(held))
    const { radius } = POCKET
    pocketed
      .clear()
      .circle(0, 0, radius + 5)
      .fill(INK)
    pocketed.circle(0, 0, radius).fill("#251f3d")
    if (part > 0) {
      pocketed
        .arc(0, 0, radius, TOP, TOP + Math.PI * 2 * part)
        .stroke({ color: spellLooks[held.name].colors[0], width: 4 })
    }
    second.tint = part >= 1 ? 0xffffff : FADED_SMALL
  }

  /** So one sees that the mirror gives back less each time. */
  const drawCracks = ({ spell }: Run) => {
    cracks.clear()
    for (const line of CRACKS.slice(0, spell?.cracks ?? 0)) {
      cracks.poly(line, false).stroke({ color: INK, width: 5, join: "bevel" })
      cracks.poly(line, false).stroke({ color: "#ffffff", width: 1.6 })
    }
  }

  return {
    view,
    draw(run, device, seconds) {
      const { spell, stats } = run
      view.visible = spell !== null
      if (!spell) return
      time += seconds
      const casts = castsOf(run)
      const ready = Math.floor(casts + 1e-6)
      if (shown !== spell.name) {
        shown = spell.name
        show(picture, spell.name)
        jump = 1
      } else if (ready !== before) jump = 1
      before = ready
      drawPocket(run)
      drawCracks(run)
      if (shownCaps !== device) {
        shownCaps = device
        for (const child of caps.removeChildren()) {
          child.destroy({ children: true })
        }
        caps.addChild(keysOf("conjure", device))
      }
      jump = Math.max(0, jump - seconds * 4)

      const isReady = ready > 0 || isGiven(run)
      const { colors } = spellLooks[spell.name]
      const isOfUse = !!aimsNow(run)?.places.length
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.4)
      back.clear()
      if (isReady) {
        back.circle(0, 0, SIGN_REACH + 8 + jump * 14)
        back.fill({
          color: colors[0],
          alpha: (isOfUse ? 0.3 : 0.12) + 0.14 * pulse + jump * 0.3,
        })
      }
      back.circle(0, 0, SIGN_REACH).fill(INK)
      back.circle(0, 0, 40).fill(isReady ? "#4a3c8a" : "#251f3d")
      ring.clear()
      // Whoever can keep two has two rings.
      const most = Math.max(1, Math.round(stats.casts))
      const wide = 11 / most
      for (let i = 0; i < most; i += 1) {
        const part = Math.max(0, Math.min(1, casts - i))
        const outer = SIGN_REACH - 2 - i * (wide + 1)
        const arc = { x: 0, y: 0, outer, inner: outer - wide, filled: 0.94 }
        const whole = { from: TOP, to: TOP + Math.PI * 2, count: PANES }
        drawArc(ring, { ...arc, ...whole, colors: [EMPTY], lead: 2 })
        const full = Math.floor(part * PANES + 1e-6)
        const each = (Math.PI * 2) / PANES
        if (full > 0) {
          const to = TOP + full * each
          drawArc(ring, {
            ...arc,
            from: TOP,
            to,
            count: full,
            lead: 2,
            colors: part >= 1 ? colors.slice(0, 2) : ["#a99fd0"],
          })
        }
        const rest = part * PANES - full
        if (rest > 0.02) {
          const from = TOP + full * each + each * 0.03
          const to = from + each * 0.94 * rest
          const more = { from, to, count: 1, filled: 1, lead: 0 }
          drawArc(ring, { ...arc, ...more, colors: ["#8478b4"] })
        }
      }
      picture.tint = isReady ? 0xffffff : FADED
      picture.scale.set(PICTURE * (1 + jump * 0.25))
      caps.alpha = isReady ? 1 : 0.4
    },
  }
}
