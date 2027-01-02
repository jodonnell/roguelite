import type { Matter } from "@/src/sim/foes/madeOf"
import { bell } from "./bell"
import type { Break } from "./break"
import { cloth } from "./cloth"
import { crust } from "./crust"
import { ghost } from "./ghost"
import { glass } from "./glass"
import { ink } from "./ink"
import { metal } from "./metal"
import { paper } from "./paper"
import { rag } from "./rag"
import { rubber } from "./rubber"
import { shell } from "./shell"
import { stone } from "./stone"
import { wax } from "./wax"
import { wood } from "./wood"

/** How each thing breaks that a foe may be made of. */
export const breaks: Readonly<Record<Matter, Break>> = {
  bell,
  cloth,
  crust,
  ghost,
  glass,
  ink,
  metal,
  paper,
  rag,
  rubber,
  shell,
  stone,
  wax,
  wood,
}
