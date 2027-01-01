import type { Game, Screen } from "@/src/session/game"
import { createBindings } from "@/src/session/bindings"
import { createButtons, NO_BUTTONS } from "@/src/session/buttons"
import { createKeyNames } from "@/src/session/keyNames"
import { createDebugDesk } from "@/src/session/debug"
import { createComfort } from "@/src/session/comfort"
import { createMenu, type Menu } from "@/src/session/menu"
import type { Hands } from "@/src/draw/pages/page"
import { createVolume } from "@/src/session/volume"
import { createLegacy, type Legacy } from "@/src/sim/legacy"

const nothing = () => {}
const memory = new Map<string, string>()
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => void memory.set(key, value),
}

/** Hands that do nothing, and whose menu shows the page that it is told to. */
export const createHands = (page: () => Menu["page"] = () => null): Hands => {
  const volume = createVolume(storage)
  const comfort = createComfort(storage, false)
  const bindings = createBindings(storage)
  const names = createKeyNames(storage)
  const { device } = createButtons({ bindings, names })
  const fullScreen = { isOn: false, canBe: true, toggle: nothing }
  const menu = createMenu({
    volume,
    comfort,
    bindings,
    fullScreen,
    quit: nothing,
    setListener: nothing,
    showRumble: nothing,
  })
  return {
    device,
    press: nothing,
    choose: nothing,
    volume,
    debug: createDebugDesk(storage),
    comfort,
    bindings,
    fullScreen,
    menu: Object.create(menu, { page: { get: page } }) as Menu,
    nameOf: names.nameOf,
  }
}

/** A game that stands still at this screen. */
export const gameWith = (
  screen: Screen,
  legacy: Legacy = createLegacy(1),
): Game => ({
  legacy,
  screen,
  isSettled: true,
  step: () => NO_BUTTONS,
  foresee: () => null,
  goAway: nothing,
  open: nothing,
  leave: nothing,
  tryOut: nothing,
  choose: nothing,
})
