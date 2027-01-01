import { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Run } from "@/src/sim/state"
import { preloadGlass } from "./glass/part"
import { createGhost } from "./lessons/ghost"
import { lessons } from "./lessons/index"
import { BROAD, createWindow, glassOfWindow, NARROW } from "./lessons/window"
import { trialsIn } from "./shows/trial"

type Shown = Readonly<{
  /** Which it is, for when one comes back. */
  name: string
  isDone: (run: Run) => boolean
  /** It is only there once this is so, if it has one. */
  comes?: (run: Run) => boolean
  window: ReturnType<typeof createWindow>
}>

/** So much of the way to being there goes a window that comes later, in a step. */
const COMING = 0.05

/**
 * The windows in the first rooms of the first castle, in which one sees how
 * everything is done, the few that come where nobody would think of it, and those in the
 * first room of a hero that is sent for the first time. They hang on the far wall, behind
 * all that moves.
 */
export const createLessonsView = (device: () => Device) => {
  const view = new Container()
  let seen: Readonly<{ run: Run; at: number }> | null = null
  let shown: Shown[] = []
  let done = new Set<string>()
  /** The keys of each move that was done in this run, in whichever room. */
  let moves = new Set<string>()

  const lessonsIn = (run: Run): Shown[] => {
    const { template } = run.castle.rooms[run.at]
    return lessons.flatMap((lesson, i) => {
      const { room, isDone, comes, isAgain, keys } = lesson
      if ((run.gone > 0 && !comes) || room !== template) return []
      if (isAgain && moves.has(keys.join())) return []
      const name = `lesson ${i}`
      const hung = { ...lesson, wide: NARROW } as const
      const window = createWindow(hung, createGhost(lesson), done.has(name))
      return [{ name, isDone, comes, window }]
    })
  }
  const showsIn = (run: Run): Shown[] =>
    trialsIn(run).map((trial, i) => {
      const name = `trial ${i}`
      const hung = { ...trial, wide: BROAD, scale: trial.size } as const
      const window = createWindow(hung, trial.create(), done.has(name))
      return { name, isDone: trial.isDone, window }
    })

  const enter = (run: Run) => {
    if (seen?.run !== run) {
      done = new Set()
      moves = new Set()
    }
    seen = { run, at: run.at }
    for (const { window } of shown) window.view.destroy({ children: true })
    const taught = lessonsIn(run)
    const tried = showsIn(run)
    if (taught.length > 0) preloadGlass(glassOfWindow(NARROW))
    if (tried.length > 0) preloadGlass(glassOfWindow(BROAD))
    shown = [...taught, ...tried]
    for (const { window, comes } of shown) {
      window.view.alpha = comes?.(run) === false ? 0 : 1
      view.addChild(window.view)
    }
  }

  return {
    view,
    step(run: Run) {
      if (seen?.run !== run || seen.at !== run.at) enter(run)
      for (const { isAgain, isDone, keys } of run.gone > 0 ? [] : lessons) {
        if (isAgain && isDone(run)) moves.add(keys.join())
      }
      if (run.freeze > 0) return
      for (const { name, isDone, comes, window } of shown) {
        if (comes && !comes(run)) continue
        const { view: glass } = window
        glass.alpha = Math.min(1, glass.alpha + COMING)
        window.step(isDone(run))
        if (window.isDone) done.add(name)
      }
    },
    draw(_run: Run, alpha: number) {
      for (const { window } of shown) window.draw(alpha, device())
    },
  }
}
