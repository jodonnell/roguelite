import type { HeroName } from "@/src/sim/heroes"
import { angler } from "./angler"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"
import type { Style } from "./style"
import { warhorse } from "./warhorse"

type Styles = Partial<Record<HeroName, Style>>
let styles: Styles | null = null

/**
 * The style of each hero that has one. They are put together only when one is
 * needed, as the knacks are: the rules call the styles, and the styles the rules.
 */
export const allStyles = (): Styles =>
  (styles ??= {
    angler,
    beekeeper,
    bellguard,
    doorward,
    foxglove,
    grandmother,
    magpie,
    miller,
    warhorse,
  })
