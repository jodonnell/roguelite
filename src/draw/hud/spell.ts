import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { castsOf } from "@/src/sim/conjure"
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

/** How far it reaches from its middle. */
export const SIGN_REACH = 54
/** How large the picture in it is. */
const PICTURE = 0.86
const PANES = 8
const TOP = -Math.PI / 2
const EMPTY = "#352d52"
const FADED = 0x6f688c

/**
 * The spell that the hero has found, in a round window. A ring of panes around it
 * fills with each hit, and it is lit when it can be cast.
 */
export const createSpellSign = (): SpellSign => {
  const back = new Graphics()
  const ring = new Graphics()
  const picture = new Container({ scale: PICTURE })
  const caps = new Container({ x: SIGN_REACH + 14 })
  const view = new Container({
    children: [back, ring, picture, caps],
    visible: false,
  })
  let shown = ""
  let shownCaps: Device | null = null
  let time = 0
  /** It jumps when it is ready, and when it is cast. */
  let jump = 0
  let before = 0

  const show = (name: SpellName) => {
    for (const child of picture.removeChildren()) child.destroy()
    picture.addChild(createPart(spellLooks[name].emblem).view)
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
        show(spell.name)
        jump = 1
      } else if (ready !== before) jump = 1
      before = ready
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
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.4)
      back.clear()
      if (isReady) {
        back.circle(0, 0, SIGN_REACH + 8 + jump * 14)
        back.fill({ color: colors[0], alpha: 0.16 + 0.1 * pulse + jump * 0.3 })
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
