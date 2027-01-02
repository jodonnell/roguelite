import { parts } from "@/src/sim/parts"
import { areas } from "@/src/sound/areas"
import { createAir } from "@/src/sound/areas/air"
import type { Ground } from "@/src/sound/areas/area"
import { playLanding, playStep } from "@/src/sound/heroes/steps"
import { createConductor } from "@/src/sound/music/conductor"
import { createOutput, synthAt, turnTo } from "@/src/sound/output"
import { later, softer } from "@/src/sound/synth"
import { createStrings } from "@/src/sound/strings"
import { FIRST_VOLUME, PIECES, WALK } from "../areas"

/*
 * The page on which one listens to the areas. `npm run sounds areas page` puts all of it into
 * one file, which needs nothing else.
 */

/** In the order in which each area has them. */
const SMALL = [
  ["A pot simmers", "Drops", "Iron cools and ticks", "A lid trembles"],
  [
    "A shelf creaks",
    "A far page",
    "A book falls over",
    "The house breathes out",
  ],
  [
    "Wind in the beams",
    "A sheet on a line",
    "A beam creaks",
    "Something knocks",
  ],
  ["Far bells", "A gust", "A weathervane"],
  ["A pen writes", "Ink drips", "A large page turns", "A nib on the glass"],
]
/** As steps were before, on any ground. */
const PLAIN: Ground = { sole: 1, long: 1, loud: 1, heel: 1, gives() {} }
const HERO = "bellguard"
const TURN_MS = 50

const byId = <Kind extends HTMLElement>(id: string) =>
  document.getElementById(id) as Kind
const isOn = (id: string) => byId<HTMLInputElement>(id).checked

const open = () => {
  const context = new AudioContext()
  // A worklet would need a file of its own.
  Object.defineProperty(context, "audioWorklet", { value: undefined })
  const output = createOutput(context)
  turnTo(output, { levels: FIRST_VOLUME, isMuted: false })
  const airSeat = context.createGain()
  airSeat.connect(output.ranks.other)
  const blow = createAir(context, {
    ...output,
    ranks: { ...output.ranks, other: airSeat },
  })
  let conductor: ReturnType<typeof createConductor> | null = null
  void createStrings(context).then((strings) => {
    conductor = createConductor(context, strings, output.music)
  })
  return { context, output, airSeat, blow, conduct: () => conductor }
}
let studio: ReturnType<typeof open> | null = null
let part: number | null = null
let walked = 0
let nextFoot = 0

const walk = ({ context, output }: ReturnType<typeof open>, at: number) => {
  const now = context.currentTime
  if (now < nextFoot) return
  walked = (walked + 1) % WALK.feet
  const ground = isOn("before") ? PLAIN : areas[at].ground
  const synth = synthAt(context, output, 0)
  // The last of them is a jump, and how it comes down.
  const isJump = walked === 0
  nextFoot = now + (isJump ? WALK.rests : WALK.apart)
  if (isJump) playLanding(later(synth, WALK.falls), HERO, 0.6, ground)
  else playStep(synth, HERO, walked % 2 === 0, ground)
}

const turn = () => {
  if (!studio) return
  const weight = isOn("fights") ? 0.6 : 0
  const loud = Number(byId<HTMLInputElement>("loud").value)
  const { context, airSeat, blow, conduct } = studio
  airSeat.gain.setTargetAtTime(loud, context.currentTime, 0.1)
  const isHeard = part !== null && !isOn("before")
  blow(
    isHeard
      ? { part: part!, loud: weight > 0 ? 0.3 : 1, isCalm: weight === 0 }
      : null,
  )
  const isPlayed = part !== null && isOn("plays")
  conduct()?.play(
    isPlayed
      ? { piece: PIECES[part!], part: 0, weight, color: 1, closes: true }
      : null,
  )
  if (part !== null && isOn("walks")) walk(studio, part)
}
setInterval(turn, TURN_MS)

const buttonIn = (id: string, name: string, press: () => void) => {
  const button = document.createElement("button")
  button.textContent = name
  button.onclick = () => {
    studio ??= open()
    void studio.context.resume()
    press()
  }
  byId(id).append(button)
  return button
}

const showSmall = (of: number) => {
  byId("small").replaceChildren()
  areas[of].happenings.forEach(({ play }, i) => {
    buttonIn("small", SMALL[of][i], () => {
      const { context, output } = studio!
      const loud = Number(byId<HTMLInputElement>("loud").value)
      if (loud > 0)
        play(softer(synthAt(context, output, 0), areas[of].loud * loud))
    })
  })
}

const buttons = parts.map(({ name }, at) =>
  buttonIn("areas", `${at + 1}. ${name}`, () => {
    part = part === at ? null : at
    showSmall(at)
    buttons.forEach((one, i) => one.classList.toggle("on", i === part))
  }),
)
showSmall(0)

const tell = () => {
  const loud = Number(byId<HTMLInputElement>("loud").value)
  const told = loud === 1 ? "as loud as in the game" : `${loud} times as loud`
  byId("told").textContent = loud === 0 ? "silent" : told
}
byId("loud").oninput = tell
tell()
