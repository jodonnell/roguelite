import type { Hero } from "@/src/sim/hero"
import type { CandleName } from "@/src/sim/candles"
import { dailyOf, endDaily } from "@/src/sim/daily"
import { type DeedName, deedNames } from "@/src/sim/deeds"
import { chronicle } from "@/src/sim/deeds/stepDeeds"
import { endingOf, type EndingPart } from "@/src/sim/endings"
import { litFor, openCandles, toggleCandle } from "@/src/sim/gate"
import type { PieceName } from "@/src/sim/gear"
import {
  affordableWeapons,
  buyWeapon,
  takeOwn,
  takeWeapon,
  weaponFor,
} from "@/src/sim/gear/arms"
import {
  affordablePieces,
  buyPiece,
  hasWardrobe,
  knownPrints,
  outfitOf,
  wearOwn,
} from "@/src/sim/gear/wardrobe"
import { FIRST_HEIR, FIRST_UPGRADE } from "@/src/sim/firstCastle"
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import {
  affordable,
  buy,
  createLegacy,
  endRun,
  giveUp,
  learnedIn,
  isGrown,
  isOpen,
  openParts,
  leftOf,
  type Legacy,
  startColorOf,
} from "@/src/sim/legacy"
import { lookAt, newsAt } from "@/src/sim/news"
import { parts } from "@/src/sim/parts"
import { draw, seedRandom } from "@/src/sim/random"
import { debugFamily, debugPlaces } from "@/src/sim/debug"
import { onward } from "@/src/sim/descent"
import { startRun, stepRun } from "@/src/sim/run"
import { readBack, writeDown } from "@/src/sim/writeDown"
import type { Run } from "@/src/sim/state"
import { isSwept, SWEEP } from "@/src/sim/sweep"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { enterArena, stepArena } from "./arena"
import { type Buttons, NO_BUTTONS } from "./buttons"
import { hurryOn, type Tale, taleOf } from "./belfry"
import type { DebugChoice } from "./debug"
import { type HenDoor, isHenDoor, nextDoor, openDoors } from "./doors"
import { nextFeather, nextPlace } from "./feathers"
import { payableFor } from "./lead"
import type { Meeting } from "./meeting"
import type { TitleChoice, TitlePage } from "./menu"
import {
  deedPlaces,
  type GateDoor,
  gatePlaces,
  isGateDoor,
  partBehind,
} from "./places"
import { OPENING } from "./opening"
import { createKeeper } from "./kept"
import type { Recorder } from "./replay/recorder"
import type { SaveStorage } from "./save"
import {
  isRackPlace,
  RACK_PLACES,
  type RackPlace,
  type WardrobeChoice,
  wardrobePlaces,
  weaponAt,
} from "./wardrobe"

/** What is shown now, and what is chosen on it. */
export type Screen =
  | {
      name: "title"
      /** What there is on it. A family that has just begun has less. */
      choices: readonly TitleChoice[]
      /** The run that one can go on with, as it was at its last door. */
      kept: Run | null
      /** Somebody wants to begin, and is asked what is to become of that run. */
      isAsking: boolean
      /** The debug run that has just ended. One is back at the page of those. */
      tried?: Run
    }
  /**
   * What happened to the castle, and for how many steps it was told. The run that
   * comes next is there already, so that its first room can be painted meanwhile.
   */
  | { name: "opening"; steps: number; next: Run }
  | { name: "heirs"; heirs: readonly Heir[]; chosen: number }
  | {
      name: "upgrades"
      heir: Heir
      chosen: UpgradeName | HenDoor | "go"
      /** How often something was too dear. */
      refusals: number
    }
  | {
      name: "gate"
      heir: Heir
      chosen: CandleName | GateDoor
      /** How often there was one candle too many. */
      refusals: number
    }
  | {
      /** What the heir puts on, and what is made after the blueprints. */
      name: "wardrobe"
      heir: Heir
      chosen: WardrobeChoice
      /** How often something could not be done. */
      refusals: number
    }
  | {
      name: "run"
      run: Run
      isPaused: boolean
      /** The key of the map is held, and the castle goes on behind it. */
      isMapOpen?: boolean
      /** The day, if it is the castle of a day. */
      day?: string
      /** What was chosen, if it is a debug run. The save knows nothing of those. */
      debug?: DebugChoice
      /** Whoever closes the game now can go on from the last door. */
      isKept?: boolean
      /** What was paid for since the last run. */
      bought: readonly UpgradeName[]
    }
  | {
      /** What is told in the belfry after each win. */
      name: "belfry"
      run: Run
      tale: Tale
      steps: number
      /** How long ago it was hurried on. */
      since: number
      /** What of the end of the story comes after it. */
      part: EndingPart | null
    }
  | { name: "ending"; run: Run; part: Exclude<EndingPart, 1> }
  | {
      name: "summary"
      run: Run
      /** The light has reached the heir's pane in the family's window. */
      hasLight: boolean
      /** The upgrades that were closed before this run, and aren't any more. */
      opened: readonly UpgradeName[]
    }
  | {
      name: "chronicle"
      chosen: DeedName
      /** What is new in it. */
      fresh: readonly DeedName[]
    }
  | {
      name: "daily"
      day: string
      /** The run that has just come back from there. */
      run: Run | null
    }
type ScreenName = Screen["name"]
/** An heir or a card by its number, an upgrade, or the way into the castle. */
type Choice =
  | number
  | UpgradeName
  | HenDoor
  | WardrobeChoice
  | CandleName
  | GateDoor
  | DeedName

export type Game = Readonly<{
  legacy: Legacy
  readonly screen: Screen
  /** Whether the screen has been seen for long enough to take presses. */
  readonly isSettled: boolean
  /** `aim` is the side of the hero that a mouse strikes to, or 0. */
  step: (buttons: Buttons, aim?: Hero["aim"]) => void
  /**
   * The run that comes next, so that its castle can be painted before anybody is
   * in it. Whose run it is may still change. In a run, nothing is foreseen.
   */
  foresee: () => Run | null
  /** Pauses a run, as nobody is there to play it. */
  goAway: () => void
  /** Turns to a page that the title leads to. */
  open: (page: TitlePage) => void
  /** Leaves a run for good, and all that is carried in it. */
  leave: () => void
  /** Begins a debug run at once, or with null ends it. */
  tryOut: (choice: DebugChoice | null) => void
  /** Chooses what a mouse points at, if it is on the page and that has settled. */
  choose: (what: Choice) => void
}>

type GameOptions = Readonly<{
  storage: SaveStorage
  seed: number
  /** Which day it is, as in 2031-04-09. */
  today?: () => string
  /** Writes down each run, if it is there. */
  recorder?: Recorder
  /** The version of the rules, as a run that was kept goes on only by its own. */
  version?: string
}>

/** Presses don't count until a screen has been seen for this many steps. */
const SETTLE_STEPS: Readonly<Record<ScreenName, number>> = {
  title: 0,
  opening: 12,
  heirs: 12,
  upgrades: 12,
  gate: 12,
  run: 0,
  belfry: 60,
  ending: 90,
  summary: 24,
  chronicle: 20,
  daily: 20,
  wardrobe: 12,
}
/** On the last page, for how long the light is on its way, unless it is hurried. */
export const LIGHT_STEPS = 87
/** For how long a run is still shown after its end. */
const FALLEN_STEPS = 110
/** So much of a fall is always seen. After that, a press goes on. */
const FALL_SEEN_STEPS = 50
const WON_STEPS = 320
const HOME_STEPS = 130
const LAST_STEPS = {
  fallen: FALLEN_STEPS,
  won: WON_STEPS,
  home: HOME_STEPS,
} as const

/** These change how loud it is, and nothing on the title. */
const OF_VOLUME: readonly string[] = ["mute", "louder", "quieter"]

const names = Object.keys(upgrades) as UpgradeName[]

/** The upgrade that a family is led to, until it has one. */
const firstOf = (legacy: Legacy) =>
  legacy.bosses === 0 &&
  Object.keys(legacy.levels).length === 0 &&
  affordable(legacy).includes(FIRST_UPGRADE)
    ? FIRST_UPGRADE
    : null

const isUpgrade = (what: unknown): what is UpgradeName =>
  (names as readonly unknown[]).includes(what)

const isOneOf = <Name>(
  places: ReadonlyMap<Name, unknown>,
  what: unknown,
): what is Name => (places as ReadonlyMap<unknown, unknown>).has(what)

/** The part of the castle that a door leads into, if one is chosen. */
const partOf = (screen: Screen): number =>
  screen.name === "gate" && isGateDoor(screen.chosen)
    ? partBehind(screen.chosen)
    : 0

export const createGame = ({
  storage,
  seed,
  today = () => "2031-04-09",
  recorder,
  version = "",
}: GameOptions): Game => {
  const keeper = createKeeper(storage, version)
  const loaded = keeper.load(seed)
  /** With a run that is kept, it is as it was before that run. */
  const { legacy } = loaded
  /** The run that the title offers to go on with. */
  let kept = loaded.run
  const titleNow = (tried?: Run): Screen => ({
    name: "title",
    ...(tried && { tried }),
    kept,
    isAsking: false,
    choices: [
      ...(kept ? (["goOn"] as const) : []),
      "begin",
      ...(legacy.lore.hasSmallDoor ? (["smallDoor"] as const) : []),
      ...(legacy.family.length > 0 ? (["daily", "chronicle"] as const) : []),
      "options",
      "quit",
    ],
  })
  /** Whether the next run begins in the small house. */
  let isBySmallDoor = false
  let screen: Screen = titleNow()
  let shownSteps = 0
  let held: Buttons = NO_BUTTONS
  let bought: UpgradeName[] = []
  /** Where one was on the hen, for the way back to it. */
  let lastFeather: UpgradeName | null = null

  const isSettled = () => shownSteps > SETTLE_STEPS[screen.name]
  /** Who was played last: that one meets the monsters too. */
  let lastHero = kept?.heir.hero ?? legacy.family.at(-1)?.hero
  const show = (next: Screen) => {
    if (next.name === "run") lastHero = next.run.heir.hero
    screen = next
    shownSteps = 0
  }
  /**
   * What was found out is safe even if the run can't be gone on with. What the hero
   * carries isn't: closing the page, or leaving, is no way home.
   */
  const save = (run: Run | null = kept) => {
    keeper.saveLegacy(run ? learnedIn(legacy, run) : legacy)
    // The family has changed, and goes on with the run.
    if (kept) keeper.keep({ legacy, run: kept })
  }
  /** Reads all again, as another window has changed it. */
  const reload = () => {
    const now = keeper.load(seed)
    Object.assign(legacy, now.legacy)
    kept = now.run
    bought = []
    show(titleNow())
  }
  /**
   * Whoever goes on from the title has the save from then on. Tells whether that is as
   * the title says. Otherwise the title says it anew.
   */
  const isStillSo = () => {
    keeper.claim()
    if (!keeper.hasChanged()) return true
    reload()
    return false
  }
  const heirsOf = (from: Legacy) =>
    drawHeirs(from, from.family.length, from.deeds)
  /** The three heirs, one of whom is sent next. */
  const showHeirs = () => {
    show({ name: "heirs", heirs: heirsOf(legacy), chosen: 0 })
  }

  /** Starts a run that is played, and not only looked at. */
  const startOwn: typeof startRun = (options) =>
    recorder ? recorder.starts(options, startRun) : startRun(options)
  /** Draws from what is handed to it: the legacy, or a copy to look ahead with. */
  const beginRun = (
    from: Legacy,
    heir: Heir,
    part = 0,
    start: typeof startRun = startRun,
    more: Partial<Parameters<typeof startRun>[0]> = {},
  ) => {
    const worn = outfitOf(from.gear)
    const weapon = weaponFor(from.arms, heir.hero)
    return start({
      random: draw(from, 2 ** 32),
      heir,
      levels: { ...from.levels },
      stats: statsOf(heir, from.levels, {
        weapon,
        worn,
        deeds: from.deeds,
      }),
      color: startColorOf(from),
      gone: from.family.length,
      met: from.met,
      beaten: from.beaten,
      remembered: from.remembered,
      hoard: from.hoard,
      luck: from.luck,
      // The first of all has a castle that teaches everything.
      isNew:
        from.family.length > 0 &&
        from.family.every(({ hero }) => hero !== heir.hero),
      left: leftOf(from),
      gear: {
        worn,
        known: knownPrints(from.gear),
        arms: from.arms.prints,
      },
      weapon,
      part,
      candles: litFor(from, part),
      deeds: from.deeds,
      panes: from.panes,
      recipe: from.recipe,
      // The first of the family meets nobody yet: there is enough to find out.
      known: from.family.length > 0 ? from.folk : undefined,
      lore: from.lore,
      isBySmallDoor,
      ...more,
    })
  }
  const nextRun = (heir: Heir, part = 0) => {
    const run = beginRun(legacy, heir, part, startOwn)
    save()
    return run
  }
  const setOut = (run: Run, isKept = false) => {
    // Whoever comes after goes in at the gate again.
    isBySmallDoor = false
    // The key that led here does nothing in there until it is pressed again.
    run.hero.held = held
    show({ name: "run", run, isPaused: false, isKept, bought })
    bought = []
  }

  /**
   * Has a piece made, if there is a finer one to be had and gold for it. What the family
   * has already is put on or taken off.
   */
  const useWardrobe = (what: PieceName | RackPlace, { hero }: Heir) => {
    if (isRackPlace(what)) return useRack(what, hero)
    const isToBuy = affordablePieces(legacy).includes(what)
    return isToBuy ? buyPiece(legacy, what) : wearOwn(legacy.gear, what)
  }
  /** Has a weapon made, or the heir set out with one that there is. */
  const useRack = (place: RackPlace, hero: HeroName) => {
    const weapon = weaponAt(place, hero)
    if (weapon === undefined) return false
    if (weapon === null) {
      takeOwn(legacy.arms, hero)
      return true
    }
    return buyWeapon(legacy, weapon) || takeWeapon(legacy.arms, weapon)
  }
  /** Where a family is led to on the page of the hen: past nothing that it can pay for. */
  const leadOf = ({ hero }: Heir) => {
    const isNew = legacy.looked.wardrobe === undefined
    const isLed = isNew && hasWardrobe(legacy.gear)
    return (
      firstOf(legacy) ??
      (isLed ? "wardrobe" : (payableFor(legacy, hero, lastFeather) ?? "go"))
    )
  }
  const toHen = (heir: Heir) =>
    show({ name: "upgrades", heir, chosen: leadOf(heir), refusals: 0 })
  /** What is new behind a door is seen by going through it. */
  const goThrough = (door: HenDoor, heir: Heir) => {
    const news = newsAt(legacy, door)
    // Whoever is led there first of all hasn't seen yet what the hen has to sell.
    const isBeforeHen = legacy.looked.wardrobe === undefined
    const way =
      isBeforeHen && payableFor(legacy, heir.hero, null) ? "hen" : "go"
    lookAt(legacy, door)
    save()
    if (door === "gate") show({ name: door, heir, chosen: "go", refusals: 0 })
    else {
      // It opens at what can be made for the first time.
      const isNew = (one: string) => news.includes(one)
      const weapon = affordableWeapons(legacy).find(isNew)
      const fresh =
        affordablePieces(legacy).find(isNew) ??
        RACK_PLACES.find(
          (place) => !!weapon && weaponAt(place, heir.hero) === weapon,
        )
      show({ name: door, heir, chosen: fresh ?? way, refusals: 0 })
    }
  }
  /** The candles that may be lit, and the doors that a lord has left open. */
  const isAtGate = (what: unknown): what is CandleName | GateDoor =>
    isGateDoor(what)
      ? openParts(legacy).includes(partBehind(what))
      : (openCandles(legacy) as readonly unknown[]).includes(what)
  const visit = (day: string) => {
    const { random, heir, levels, candles, part } = dailyOf(day)
    const run = startOwn({
      random,
      heir,
      levels,
      stats: statsOf(heir, levels),
      color: 0,
      met: legacy.met,
      lord: parts[part].boss,
      part,
      last: part,
      candles,
      deeds: legacy.deeds,
      // It is the same for everybody, whatever their families have done.
      boons: [],
      // Nothing comes home from there.
      gear: { known: null },
    })
    show({ name: "run", run, isPaused: false, bought: [], day })
  }

  const endVisit = (run: Run, day: string) => {
    endDaily(legacy, day, run)
    chronicle(legacy, run.deeds.done)
    save()
    show({ name: "daily", day, run })
  }
  const showSummary = (run: Run, opened: readonly UpgradeName[]) =>
    show({ name: "summary", run, hasLight: false, opened })
  /** Hands down to a family what a run that is over has brought. */
  const handDown = (to: Legacy, run: Run) => {
    const part = endingOf(to, run)
    endRun(to, run)
    if (part) to.endings = part
    chronicle(to, run.deeds.done)
    return part
  }
  /** The run whose end is in the save already, though it is still shown. */
  let settled: Run | null = null
  /**
   * Has the end of a run count before any page tells of it, so that closing the game
   * is no way around it.
   */
  const settle = (run: Run) => {
    settled = run
    const after = readBack(writeDown(legacy)) as Legacy
    handDown(after, run)
    // First this, as it makes room.
    keeper.drop()
    keeper.saveLegacy(after)
  }
  /** Keeps a run as it is now. Tells whether one can go on with it. */
  const keep = (run: Run) => {
    save(run)
    return keeper.keep({ legacy, run })
  }
  /** What opened up in the run that is over. */
  let opened: readonly UpgradeName[] = []
  const end = (run: Run) => {
    const closed = names.filter((name) => !isOpen(legacy, name))
    const part = handDown(legacy, run)
    save()
    opened = closed.filter((name) => isOpen(legacy, name))
    if (run.ending !== "won") showSummary(run, opened)
    else {
      const tale = taleOf(legacy.family)
      show({ name: "belfry", run, tale, steps: 0, since: 0, part })
    }
  }
  const showChronicle = () => {
    const news = newsAt(legacy, "chronicle")
    const fresh = legacy.deeds.filter((name) => news.includes(name))
    const chosen = fresh[0] ?? legacy.deeds.at(-1) ?? deedNames[0]
    show({ name: "chronicle", chosen, fresh })
    lookAt(legacy, "chronicle")
    save()
  }

  const goOn = () => {
    if (!kept) return
    const run = kept
    kept = null
    setOut(run, true)
  }
  /** Asks what is to become of the run that is kept, before another begins. */
  const ask = () =>
    show({ name: "title", choices: ["goOn", "giveUp"], kept, isAsking: true })
  const giveUpKept = () => {
    if (!kept) return
    const run = kept
    kept = null
    giveUp(run)
    keeper.drop()
    end(run)
  }

  const leave = () => {
    // What is found in the castle of the day only counts at its end.
    if (screen.name !== "run" || screen.day || screen.debug) return
    if (!screen.run.ending) save(screen.run)
  }
  /** How many debug runs there were: each has a castle of its own. */
  let tries = 0
  const beginDebug = (choice: DebugChoice) => {
    // A real run is left as if the game were closed.
    if (screen.name === "run" && !screen.debug) {
      leave()
      reload()
    }
    const { strength, hero, cannotFall } = choice
    const place = debugPlaces.flat().find(({ id }) => id === choice.place)
    if (!place) return
    const { part, lord, beginsAt } = place
    if (choice.monster) {
      beginMeeting({ ...choice, hero: lastHero ?? hero }, part, choice.monster)
      return
    }
    const family = debugFamily({ part, strength, hero }, seed + tries)
    tries += 1
    isBySmallDoor = false
    const heir = { ...drawHeirs(family)[0], hero }
    const more = { lord, beginsAt, cannotFall }
    const run = beginRun(family, heir, part, startOwn, more)
    run.hero.held = held
    show({ name: "run", run, isPaused: false, bought: [], debug: choice })
  }
  /** Always in the same castle, so that its glass is painted only once. */
  const beginMeeting = (
    choice: DebugChoice,
    part: number,
    monster: Meeting,
  ) => {
    const { strength, hero } = choice
    const family = debugFamily({ part, strength, hero }, 0)
    const [{ name }] = drawHeirs(family)
    // Without any jars, this quirk does nothing at all.
    const heir: Heir = { name, hero, quirk: "jarTalker" }
    const more = { deeds: deedNames, boons: [], holds: [], color: 1 }
    const run = beginRun(family, heir, part, startRun, more)
    run.random = seedRandom(seed + tries)
    tries += 1
    enterArena(run, monster)
    run.hero.held = held
    show({ name: "run", run, isPaused: false, bought: [], debug: choice })
  }
  const isDebug = () => screen.name === "run" && !!screen.debug
  /** Nothing of a meeting is written down. */
  const isMeeting = () => screen.name === "run" && !!screen.debug?.monster

  const stepScreen = (
    buttons: Buttons,
    isPressed: (key: keyof Buttons) => boolean,
    aim: Hero["aim"],
  ) => {
    const isConfirmed =
      isPressed("confirm") || isPressed("jump") || isPressed("attack")
    const right = Number(isPressed("right")) - Number(isPressed("left"))
    const down = Number(isPressed("down")) - Number(isPressed("up"))
    switch (screen.name) {
      case "title": {
        const keys = Object.keys(buttons) as (keyof Buttons)[]
        if (keys.some((key) => isPressed(key) && !OF_VOLUME.includes(key))) {
          if (screen.isAsking || !isStillSo()) break
          isBySmallDoor = false
          if (kept) {
            ask()
            break
          }
          // The first of the family is chosen by where it stood.
          if (legacy.family.length > 0) showHeirs()
          else if (legacy.hasHeard) setOut(nextRun(FIRST_HEIR))
          else {
            legacy.hasHeard = true
            save()
            show({ name: "opening", steps: 0, next: nextRun(FIRST_HEIR) })
          }
        }
        break
      }
      case "opening": {
        const keys = Object.keys(buttons) as (keyof Buttons)[]
        const isSkipped = keys.some(
          (key) => isPressed(key) && !OF_VOLUME.includes(key),
        )
        screen.steps += 1
        if (isSkipped || screen.steps >= OPENING.ends) setOut(screen.next)
        break
      }
      case "heirs": {
        const { heirs } = screen
        if (isPressed("pause")) {
          show(titleNow())
          break
        }
        screen.chosen = (screen.chosen + right + heirs.length) % heirs.length
        if (isConfirmed) {
          toHen(heirs[screen.chosen])
        }
        break
      }
      case "upgrades":
        // Whoever would rather keep the gold is on the way with one key.
        if (isPressed("pause")) {
          screen.chosen = "go"
          break
        }
        if (right || down) {
          const { chosen } = screen
          const way = [right, right ? 0 : down] as const
          const isAtDoor = chosen === "go" || isHenDoor(chosen)
          const door = isAtDoor
            ? nextDoor(openDoors(legacy), chosen, ...way)
            : null
          const from = isAtDoor ? "go" : chosen
          const next = door ?? nextFeather(legacy, from, ...way, lastFeather)
          if (next !== "go" && !isHenDoor(next)) lastFeather = next
          screen.chosen = next
        }
        if (!isConfirmed) break
        if (screen.chosen === "go") setOut(nextRun(screen.heir))
        else if (isHenDoor(screen.chosen)) {
          goThrough(screen.chosen, screen.heir)
        } else {
          const { chosen, heir } = screen
          const isFirst = chosen === firstOf(legacy)
          if (buy(legacy, chosen)) {
            bought = [...new Set([...bought, chosen])]
            chronicle(legacy)
            if (isFirst || !affordable(legacy).includes(chosen)) {
              screen.chosen = leadOf(heir)
            }
            save()
          } else screen.refusals += 1
        }
        break
      case "gate":
        if (isPressed("pause")) {
          toHen(screen.heir)
          break
        }
        if (right || down) {
          const places = new Map(
            [...gatePlaces].filter(([name]) => isAtGate(name)),
          )
          const { chosen } = screen
          screen.chosen = nextPlace(places, chosen, right, right ? 0 : down)
        }
        if (!isConfirmed) break
        if (isGateDoor(screen.chosen)) {
          setOut(nextRun(screen.heir, partBehind(screen.chosen)))
        } else if (toggleCandle(legacy, screen.chosen)) save()
        else screen.refusals += 1
        break
      case "wardrobe": {
        const { chosen, heir } = screen
        if (isPressed("pause")) {
          toHen(heir)
          break
        }
        if (right || down) {
          screen.chosen = nextPlace(
            wardrobePlaces,
            chosen,
            right,
            right ? 0 : down,
          )
        }
        if (!isConfirmed) break
        if (chosen === "go") setOut(nextRun(heir))
        else if (chosen === "hen") toHen(heir)
        else if (useWardrobe(chosen, heir)) {
          lookAt(legacy, "wardrobe")
          save()
        } else screen.refusals += 1
        break
      }
      case "run": {
        const { run, day, debug } = screen
        const isOwn = !day && !debug
        if (isPressed("pause")) screen.isPaused = !screen.isPaused
        screen.isMapOpen = buttons.map && !screen.isPaused
        if (screen.isPaused) break
        // On cards and in a talk, the keys for a yes and for back are good as well.
        const isAsked = run.finds.offer !== null || run.folk.talk !== null
        const { jump, down, confirm, back } = buttons
        const given = isAsked
          ? { ...buttons, jump: jump || confirm, down: down || back }
          : buttons
        if (!isMeeting()) recorder?.steps(run, given, aim)
        stepRun(run, given, aim)
        if (debug?.monster) {
          if (stepArena(run, debug.monster)) beginDebug(debug)
          break
        }
        recorder?.stepped(run)
        const isAtDoor = run.events.some(({ type }) => type === "room")
        const isFoundOut = run.events.some(
          ({ type }) =>
            type === "secret" ||
            type === "oddment" ||
            type === "lowSecret" ||
            type === "lordDoor" ||
            type === "wayOpened",
        )
        if (isOwn) {
          if (run.ending) {
            if (settled !== run) settle(run)
          } else {
            // Somebody has helped the hero up after all.
            if (settled === run) {
              settled = null
              save(run)
              if (screen.isKept) keeper.putBack()
            }
            if (isAtDoor) screen.isKept = keep(run)
            else if (isFoundOut) save(run)
          }
        }
        const next = onward(run)
        if (next !== run) {
          screen.run = next
          if (isOwn) screen.isKept = keep(next)
          break
        }
        const lastSteps = LAST_STEPS[run.ending ?? "fallen"]
        const isHurried =
          run.ending === "fallen" &&
          !isSwept(run) &&
          isConfirmed &&
          run.endingSteps >= FALL_SEEN_STEPS
        if (run.endingSteps < lastSteps && !isHurried) break
        // Nobody has to wait until the first has been swept out.
        if (isSwept(run) && run.endingSteps < SWEEP.ends && !isConfirmed) break
        if (debug) show(titleNow(run))
        else if (day) endVisit(run, day)
        else end(run)
        break
      }
      case "belfry": {
        const { run, tale, part } = screen
        screen.steps += 1
        screen.since += 1
        if (!isConfirmed) break
        const next = hurryOn(tale, screen.steps, screen.since)
        if (next === null) {
          // The first part of it was told up there.
          if (part && part !== 1) show({ name: "ending", run, part })
          else showSummary(run, opened)
        } else if (next !== screen.steps) {
          screen.steps = next
          screen.since = 0
        }
        break
      }
      case "ending":
        if (isConfirmed) showSummary(screen.run, opened)
        break
      case "summary":
        if (screen.hasLight && isConfirmed) showHeirs()
        else if (isConfirmed || shownSteps >= LIGHT_STEPS) {
          screen.hasLight = true
        }
        break
      case "chronicle":
        if (right || down) {
          const { chosen } = screen
          screen.chosen = nextPlace(deedPlaces, chosen, right, right ? 0 : down)
        }
        if (isPressed("pause") || isConfirmed) show(titleNow())
        break
      case "daily":
        if (isPressed("pause")) show(titleNow())
        else if (isConfirmed) visit(screen.day)
        break
    }
  }

  const foresee = () => {
    if (screen.name === "run") return null
    if (kept) return kept
    const copy = { ...legacy }
    if ("heir" in screen) {
      return beginRun(copy, screen.heir, partOf(screen))
    }
    if (screen.name === "opening") return screen.next
    const gone = copy.family.length
    if (gone === 0) return beginRun(copy, FIRST_HEIR)
    const heirs = screen.name === "heirs" ? screen.heirs : heirsOf(copy)
    return beginRun(copy, heirs[0])
  }
  try {
    foresee()
  } catch {
    // The save tells of something that is no longer in the game. As nobody could go on
    // with it, it makes no sense, and a family begins anew.
    Object.assign(legacy, createLegacy(seed))
    screen = titleNow()
  }

  return {
    legacy,
    get screen() {
      return screen
    },
    get isSettled() {
      return isSettled()
    },
    step(buttons, aim = 0) {
      const before = held
      held = buttons
      // Somebody has begun in another window: that one goes on with the save.
      const isOfSave = screen.name !== "title" && !isDebug()
      if (isOfSave && keeper.isLost()) reload()
      shownSteps += 1
      const takesPresses = isSettled()
      stepScreen(
        buttons,
        (key) => takesPresses && buttons[key] && !before[key],
        aim,
      )
      if (!isMeeting()) recorder?.sees(screen, legacy)
    },
    open(page) {
      if (screen.name !== "title") return
      if (page === "stay") {
        show(titleNow())
        return
      }
      if (!isStillSo()) return
      if (page === "goOn") goOn()
      else if (page === "giveUp") giveUpKept()
      else if (page === "chronicle") showChronicle()
      else if (page === "smallDoor") {
        isBySmallDoor = true
        if (kept) ask()
        else showHeirs()
      } else show({ name: "daily", day: today(), run: null })
    },
    foresee,
    goAway() {
      if (screen.name === "run") screen.isPaused = true
    },
    leave,
    tryOut(choice) {
      if (choice) beginDebug(choice)
      else if (screen.name === "run" && screen.debug) show(titleNow(screen.run))
      // It is written down from its first step on.
      if (!isMeeting()) recorder?.sees(screen, legacy)
    },
    choose(what) {
      if (!isSettled()) return
      if (typeof what === "number") {
        if (screen.name === "heirs" && what in screen.heirs) {
          screen.chosen = what
        }
        const offer = screen.name === "run" ? screen.run.finds.offer : null
        // The one after the last card is what there is instead of them.
        if (offer && what <= offer.cards.length) offer.chosen = what
        const talk = screen.name === "run" ? screen.run.folk.talk : null
        if (talk && what in talk.choices) talk.chosen = what
        return
      }
      if (screen.name === "upgrades") {
        const isDoor = isHenDoor(what) && openDoors(legacy).includes(what)
        if (isDoor || what === "go") screen.chosen = what
        else if (isUpgrade(what) && isGrown(legacy, what)) {
          screen.chosen = what
          lastFeather = what
        }
      } else if (screen.name === "wardrobe") {
        if (isOneOf(wardrobePlaces, what)) screen.chosen = what
      } else if (screen.name === "gate") {
        if (isAtGate(what)) screen.chosen = what
      } else if (
        screen.name === "chronicle" &&
        deedPlaces.has(what as DeedName)
      ) {
        screen.chosen = what as DeedName
      }
    },
  }
}
