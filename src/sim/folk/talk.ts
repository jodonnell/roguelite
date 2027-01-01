import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import type { Choice, Folk, Guest, Line, Saying } from "./folk"
import { folkOf } from "./index"
import { useKeepsake } from "./keepsakes"
import { memoryOf } from "./memory"
import { fillIn, greetingOf, isEnded } from "./tales"
import { say } from "./say"
import { AT_SUPPER, sayAtSupper } from "./supper"

/** A line doesn't take a press before it was seen for so long, nor does a choice. */
const LINE_SETTLES = 6
const CHOICE_SETTLES = 16
/** Nothing hurts the hero just after it has listened. */
const SAFE_STEPS = 45

/** It is always the first, so that nobody takes anything who only presses on. */
const LEAVE: Choice = {
  id: "leave",
  word: "Walk on",
  does: "It costs nothing.",
}

const show = (run: Run, guest: Guest, { lines, choices = [] }: Saying) => {
  run.folk.talk = {
    guest: run.folk.guests.indexOf(guest),
    lines: lines.map((line) => fillIn(run, guest.name, line)),
    at: 0,
    choices: choices.length > 0 ? [LEAVE, ...choices] : [],
    chosen: 0,
    refusals: 0,
    steps: 0,
  }
  say(run, guest, "speaks")
}

/** What it has to tell to this ringer, before it comes to the point. */
const tell = (run: Run, guest: Guest, folk: Folk): Line[] => {
  if (guest.state === AT_SUPPER) return sayAtSupper(run, guest)
  const memory = memoryOf(run, guest.name)
  const greeting = memory.met > 0 ? [greetingOf(folk, memory)] : []
  const chapter = folk.tale[memory.chapter]
  memory.met += 1
  if (!chapter || memory.deeds < chapter.needs) return greeting
  memory.chapter += 1
  if (!isEnded(guest.name, memory)) return [...greeting, ...chapter.lines]
  const { keepsake } = folk
  say(run, guest, "keepsake", { health: useKeepsake(run, guest.name) })
  const gift = `${keepsake.name}. ${keepsake.does}`
  return [...greeting, ...chapter.lines, { text: gift, mood: "gift" }]
}

const smallTalk = ({ small }: Folk, guest: Guest): Line => {
  guest.chats += 1
  return small[(guest.chats - 1) % small.length]
}

/** Has one of the folk say what it has to say now. */
export const beginTalk = (run: Run, guest: Guest) => {
  const folk = folkOf(guest.name)
  const told = guest.hasTold ? [] : tell(run, guest, folk)
  guest.hasTold = true
  const offer = folk.offers(run, guest)
  show(run, guest, {
    lines: [...told, ...(offer?.lines ?? [])],
    choices: offer?.choices,
  })
  if (run.folk.talk?.lines.length === 0) {
    show(run, guest, { lines: [smallTalk(folk, guest)] })
  }
}

const close = (run: Run) => {
  run.folk.talk = null
  run.hero.safeSteps = Math.max(run.hero.safeSteps, SAFE_STEPS)
}

/** Plays a step in which somebody is listened to. */
export const stepTalk = (run: Run, input: Input) => {
  const { hero, folk } = run
  const { talk } = folk
  if (!talk) return
  const isPressed = (key: keyof Input) => input[key] && !hero.held[key]
  const right = Number(isPressed("right")) - Number(isPressed("left"))
  const isTaken = isPressed("jump") || isPressed("attack")
  const isOn = isTaken || isPressed("up")
  const isLeft = isPressed("down") || isPressed("dash")
  hero.held = input
  folk.held = input
  talk.steps += 1
  const guest = folk.guests[talk.guest]
  const isLast = talk.at === talk.lines.length - 1
  const { choices } = talk
  if (isLeft) close(run)
  else if (isLast && choices.length > 0) {
    if (right) {
      talk.chosen = (talk.chosen + right + choices.length) % choices.length
      say(run, guest, "chooses")
    }
    if (!isTaken || talk.steps <= CHOICE_SETTLES) return
    const { id, isShut } = choices[talk.chosen]
    if (id === LEAVE.id) close(run)
    else if (isShut) {
      talk.refusals += 1
      say(run, guest, "refuses")
    } else show(run, guest, folkOf(guest.name).answers(run, guest, id))
  } else if (isOn && talk.steps > LINE_SETTLES) {
    if (isLast) close(run)
    else {
      talk.at += 1
      talk.steps = 0
      say(run, guest, "speaks")
    }
  }
}
