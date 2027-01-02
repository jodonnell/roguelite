import { goldInProp, spillCake, spillGold } from "@/src/sim/loot"
import { type Prop, type PropName, PROPS } from "@/src/sim/props"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Quirk } from "./quirk"

/**
 * A hoard has to be fought for, and a trove to be dared. They don't listen. Nor does the
 * trunk of a visitor, which is from elsewhere.
 */
export type Listener = Exclude<PropName, "hoard" | "trove" | "trunk">
/** Which jar it talks with, and for how many steps. */
export type Chat = { id: number | null; steps: number }

const NEAR = 105
const LEVEL = 30
/** A chest takes more persuading. */
const PERSUADED_AFTER = { jar: 60, chest: 130 } as const
const TIMES = 2

type Heard = Prop & { kind: Listener }

const canHear = (prop: Prop): prop is Heard =>
  prop.kind !== "hoard" && prop.kind !== "trove" && prop.kind !== "trunk"

const listener = ({ hero, rooms, at }: Run): Heard | undefined => {
  if (!hero.isGrounded || hero.move !== "free") return undefined
  const awayOf = ({ x }: Prop) => Math.abs(x - hero.x)
  return rooms[at].props
    .filter(canHear)
    .filter((prop) => Math.abs(prop.y - hero.y) < LEVEL && awayOf(prop) < NEAR)
    .sort((a, b) => awayOf(a) - awayOf(b))[0]
}

/** It gives all it has, and twice that, as it was asked so nicely. */
const give = (run: Run, prop: Heard) => {
  const room = run.rooms[run.at]
  const { kind, x } = prop
  const { height, cakeOdds } = PROPS[kind]
  const y = prop.y - height / 2
  room.props = room.props.filter((other) => other !== prop)
  run.events.push({ type: "given", x, y, prop: kind })
  spillGold(run, goldInProp(run, PROPS[kind]) * TIMES, x, y)
  if (draw(run, cakeOdds) === 0) spillCake(run, x, y)
}

export const jarTalker: Quirk = {
  name: "Talks with Jars",
  blurb:
    "Wait beside jars and chests for double gold. It takes a second or two.",
  step(run) {
    run.odd.chat ??= { id: null, steps: 0 }
    const { chat } = run.odd
    const prop = listener(run)
    if (!prop) {
      Object.assign(chat, { id: null, steps: 0 })
      return
    }
    if (chat.id !== prop.id) {
      Object.assign(chat, { id: prop.id, steps: 0 })
      const { x, y, kind } = prop
      run.events.push({
        type: "chat",
        x,
        y: y - PROPS[kind].height,
        prop: kind,
      })
    }
    chat.steps += 1
    if (chat.steps >= PERSUADED_AFTER[prop.kind]) give(run, prop)
  },
}
