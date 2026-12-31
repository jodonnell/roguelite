import { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Run } from "@/src/sim/state"
import { preloadGlass } from "./glass/part"
import { lessons } from "./lessons/index"
import { createWindow, windowGlass } from "./lessons/window"

type Shown = Readonly<{
  which: number
  window: ReturnType<typeof createWindow>
}>

/**
 * The windows in the first rooms of the first castle, in which one sees how
 * everything is done. They hang on the far wall, behind all that moves.
 */
export const createLessonsView = (device: () => Device) => {
  const view = new Container()
  let seen: Readonly<{ run: Run; at: number }> | null = null
  let shown: Shown[] = []
  let done = new Set<number>()

  const enter = (run: Run) => {
    if (seen?.run !== run) done = new Set()
    seen = { run, at: run.at }
    for (const { window } of shown) window.view.destroy({ children: true })
    const { template } = run.castle.rooms[run.at]
    shown = lessons.flatMap((lesson, which) =>
      run.gone === 0 && lesson.room === template
        ? [{ which, window: createWindow(lesson, done.has(which)) }]
        : [],
    )
    if (shown.length > 0) preloadGlass(windowGlass)
    for (const { window } of shown) view.addChild(window.view)
  }

  return {
    view,
    step(run: Run) {
      if (seen?.run !== run || seen.at !== run.at) enter(run)
      if (run.freeze > 0) return
      for (const { which, window } of shown) {
        window.step(lessons[which].isDone(run))
        if (window.isDone) done.add(which)
      }
    },
    draw(_run: Run, alpha: number) {
      for (const { window } of shown) window.draw(alpha, device())
    },
  }
}
