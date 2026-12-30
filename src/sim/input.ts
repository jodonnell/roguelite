/** The buttons that are held in a step. */
export type Input = Readonly<{
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  jump: boolean
  attack: boolean
  dash: boolean
  spell: boolean
}>

export const NO_INPUT: Input = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  attack: false,
  dash: false,
  spell: false,
}
