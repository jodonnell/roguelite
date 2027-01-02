import type { ShotLook } from "@/src/sim/shots"
import type { Glass } from "../glass/paintPart"
import { atticShotGlass, atticShots } from "./attic"
import { beddingShotGlass, beddingShots } from "./bedding"
import { bellShotGlass, bellShots } from "./bells"
import { blotShotGlass, blotShots } from "./blot"
import { candleGlass, candleShot } from "./candle"
import { championShotGlass, championShots } from "./champions"
import { dishGlass, dishShots } from "./dishes"
import { fireShotGlass, fireShotHalos, fireShots } from "./fire"
import { gearShotGlass, gearShots } from "./gear"
import { hoardShotGlass, hoardShots } from "./hoard"
import { againShotGlass, againShotHalos, againShots } from "./hundredwight"
import { insomniarchShotGlass, insomniarchShots } from "./insomniarch"
import { organShotGlass, organShots } from "./organ"
import { ounceShotGlass, ounceShots } from "./ounce"
import { pinShot } from "./pin"
import { pipGlass, pipShot } from "./pip"
import { realmShotGlass, realmShots } from "./realms"
import { roofShotGlass, roofShots } from "./roofs"
import { sentShotGlass, sentShotHalos, sentShots } from "./sent"
import type { ShotView } from "./shotView"
import { tomeGlass, tomeShot } from "./tome"
import { willShotGlass, willShots } from "./will"

type Create = (glow: string) => ShotView

type ShotPicture = Readonly<{
  create: Create
  /** What is painted before the first of them flies, and what has its glow made by then. */
  glass: readonly Glass[]
  halos: readonly Glass[]
}>

/** Shots that belong together, and have their glass in common. */
const family = <Look extends ShotLook>(
  shots: Readonly<Record<Look, Create>>,
  glass: readonly Glass[] = [],
  halos: readonly Glass[] = [],
) =>
  Object.fromEntries(
    Object.entries<Create>(shots).map(([look, create]) => [
      look,
      { create, glass, halos },
    ]),
  ) as Record<Look, ShotPicture>

/**
 * All that flies or burns. A new one goes into the file of its family, or gets a file and
 * a line here. If a look has no picture, the types say so.
 */
export const shotPictures: Readonly<Record<ShotLook, ShotPicture>> = {
  ...family(bellShots, bellShotGlass, bellShotGlass),
  ...family(blotShots, blotShotGlass, blotShotGlass),
  ...family({ candle: candleShot }, [candleGlass], [candleGlass]),
  ...family(fireShots, fireShotGlass, fireShotHalos),
  ...family(sentShots, sentShotGlass, sentShotHalos),
  ...family(organShots, organShotGlass, organShotGlass),
  ...family(beddingShots, beddingShotGlass, beddingShotGlass),
  ...family(ounceShots, ounceShotGlass, ounceShotGlass),
  ...family(atticShots, atticShotGlass, atticShotGlass),
  ...family({ tome: tomeShot }, tomeGlass, tomeGlass),
  ...family(championShots, championShotGlass),
  ...family(realmShots, realmShotGlass),
  ...family(roofShots, roofShotGlass),
  ...family(insomniarchShots, insomniarchShotGlass, insomniarchShotGlass),
  ...family(dishShots, dishGlass),
  ...family({ pip: pipShot }, [pipGlass], [pipGlass]),
  ...family(willShots, willShotGlass, willShotGlass),
  ...family(gearShots, gearShotGlass),
  ...family(againShots, againShotGlass, againShotHalos),
  ...family(hoardShots, hoardShotGlass, hoardShotGlass),
  ...family({ pin: pinShot }),
}
