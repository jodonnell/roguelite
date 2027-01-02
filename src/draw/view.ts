import { Container, Graphics, Point } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import { isHuntedHere } from "@/src/sim/hunter/hunter"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { createGreetingView } from "./champions/greeting"
import { createAimsView } from "./aims"
import { createPlate } from "./champions/plate"
import { createBedtimeView } from "./bedtime"
import { createCandlesView } from "./candles"
import { edgeLight } from "./castle"
import { heldTint, holdsBack, makeClearer } from "./clear"
import { createConjuredView } from "./conjured"
import { createCursor } from "./cursor"
import { createEffects } from "./effects"
import { createFlashes } from "./flashes"
import { createBlame } from "./danger/blame"
import { createDeeperView } from "./deeper"
import { createEntranceView } from "./entrance"
import { createExitsView } from "./exits"
import { createFindsView } from "./finds"
import { createFolkView } from "./folk"
import { createFoesView, preloadFoes } from "./foes"
import { createGeeseView } from "./geese"
import { paintAhead } from "./glass/part"
import { sendNext } from "./glass/uploads"
import { castleLight, foesLight } from "./glass/nightfall"
import { createFurnitureView } from "./furniture"
import { createAuraView } from "./gear/aura"
import { createCarriedView } from "./gear/carried"
import { createLyingView } from "./gear/lying"
import { createGiftsView } from "./gifts"
import { createGiveView } from "./give"
import { createHasteView } from "./haste"
import { createHeroView } from "./hero"
import { createHomewardWords } from "./homeward"
import { createBellWords } from "./hunter/bellWords"
import { createHud } from "./hud"
import type { Corner } from "./hud/clear"
import { createLaundryView } from "./laundry"
import { createTableclothView } from "./tablecloth"
import { createTrayView } from "./tray"
import { createKettlesView } from "./kettles"
import { createMoonriseView } from "./moonrise"
import { createLastSupperView } from "./lastSupper"
import { createRunawaysView } from "./runaways"
import { createLeavesView } from "./leaves"
import { createLordDoorsView } from "./lordDoors"
import { createLessonsView } from "./lessons"
import { createLecternsView } from "./lecterns"
import { createFunView } from "./fun"
import { createFriendView } from "./friend"
import { createIris } from "./iris"
import { createDoorEyesView } from "./hunter/doorEyes"
import { createSnufferView } from "./snuffer"
import { createTrailView } from "./hunter/trail"
import { INK } from "./look"
import { createKinView } from "./kin/view"
import { createLuckyView } from "./lucky/view"
import { createBossName } from "./moments/bossName"
import { createLordSays } from "./moments/lordSays"
import { createRecallsView } from "./revenge/recalls"
import { createClearedWords } from "./moments/cleared"
import { createPrizeView } from "./moments/prize"
import type { Hands } from "./pages/page"
import { createOomph } from "./oomph"
import { createQuirksView } from "./quirks/view"
import { createRoomView } from "./room"
import { createRoomName } from "./roomName"
import { createScreens } from "./screens"
import type { TitleName } from "./pages/titles/asked"
import { createSecretsView } from "./secrets"
import { createTradeView } from "./seller"
import { createShotsView } from "./shots"
import { createSiegeView } from "./siege"
import { STAGE_HEIGHT, STAGE_WIDTH, type Stage } from "./stage"
import { createSpikesView } from "./spikes"
import { createStory } from "./story"
import { createSweepView } from "./sweep"
import { createThingsView } from "./things"
import { createTrapsView } from "./traps"
import { createTricksView } from "./upgrades/tricks"
import { turns } from "./turns"
import { createThornsView } from "./thorns/view"
import { createWornView } from "./upgrades/worn"
import { createWildView } from "./wild"

type View = Readonly<{
  /** Called when there is a graphics card again, after it was taken away. */
  restore: () => void
  /** Whether a run has to wait until its first room can be shown. */
  isWaiting: (screen: Screen) => boolean
  /** Whether a place in the window is to the left (-1) or right of the hero, or on it. */
  sideOf: (place: Readonly<{ x: number; y: number }>, run: Run) => -1 | 0 | 1
  /** Called after each step of the game, to show what happened in it. */
  step: (screen: Screen) => void
  /** Called for each frame, somewhere between two steps. */
  draw: (game: Game, alpha: number) => void
}>

/** A part of what is as far away as the hero. Some only stand there. */
type Layer = Readonly<{
  view: Container
  step?: (run: Run) => void
  draw?: (run: Run, alpha: number) => void
}>

const VEIL_FADE = 0.86
/** How far what finds, spells and quirks put into a room steps back: see `brought`. */
const OWN = 0.45
/** So much less is seen of sparks and numbers while a foe begins to wind up. */
const SPARKS_HOLD_BACK = 0.45

/**
 * If the first room takes longer than this, a run begins without its glass, which comes
 * while one walks. Who has just pressed a key and sees nothing happen is soon gone.
 */
const LONGEST_WAIT_MS = 2500
/** For so long at least one sees how far up the castle one has come. */
const PASSAGE_MS = 2600

/** `hasFamily` is whether others were sent before, who heard the opening. */
export const createView = (
  { app, root }: Stage,
  hands: Hands,
  hasFamily: boolean,
  title?: TitleName,
): View => {
  // What hurts comes first, so that its glass is painted before all else.
  const shots = createShotsView()
  const blame = createBlame()
  const room = createRoomView()
  const laundry = createLaundryView()
  const lessons = createLessonsView(hands.device)
  const leaves = createLeavesView()
  const traps = createTrapsView()
  const furniture = createFurnitureView(hands.comfort)
  const spikes = createSpikesView()
  const siege = createSiegeView()
  const things = createThingsView()
  const roomName = createRoomName()
  const bossName = createBossName()
  const recalls = createRecallsView()
  const trade = createTradeView(hands)
  const folk = createFolkView(hands)
  const homeward = createHomewardWords(hands)
  preloadFoes()
  const finds = createFindsView()
  const flashes = createFlashes(hands.comfort)
  const foes = createFoesView(flashes, (foe) => oomph.bodyOf(foe))
  const geese = createGeeseView()
  const friend = createFriendView()
  const entrance = createEntranceView()
  const moonrise = createMoonriseView()
  const quirks = createQuirksView(hands.comfort, flashes)
  const worn = createWornView()
  const tricks = createTricksView()
  const secrets = createSecretsView()
  const lying = createLyingView()
  const aura = createAuraView()
  const carried = createCarriedView()
  const effects = createEffects(hands.comfort, flashes, room.window)
  const hero = createHeroView(effects.sparks)
  const { comfort } = hands
  const oomph = createOomph({ comfort, flashes, room, hero })
  const haste = createHasteView()
  const sweep = createSweepView(hero.view)
  const fun = createFunView()
  const conjured = createConjuredView()
  const plate = createPlate()
  const greeting = createGreetingView()
  const lucky = createLuckyView()
  const wild = createWildView(hands)
  const kin = createKinView(hands)
  const candles = createCandlesView(() => seen, room.windowLight)
  const hud = createHud(hands, hero.gauge)
  const story = createStory()
  const screens = createScreens(hands, hasFamily, title)
  const iris = createIris()
  const gifts = createGiftsView()
  const cleared = createClearedWords()
  const showCursor = createCursor(app)
  /** It covers the first room of a run for a moment. */
  const veil = new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(INK)
  veil.visible = false

  /** The corner of what is seen of the room now. */
  let seen: Corner = { x: 0, y: 0, scale: 1 }
  const deeper = createDeeperView()
  const lordDoors = createLordDoorsView(hands)
  const exits = createExitsView()
  const lecterns = createLecternsView(hands)
  /** From the back to the front. In this order they step, and are drawn. */
  const layers: readonly Layer[] = [
    { view: room.middle },
    { view: entrance.view },
    lessons,
    deeper,
    lordDoors,
    exits,
    createDoorEyesView(),
    laundry,
    { view: tricks.far },
    { view: moonrise.back },
    { view: furniture.view, draw: furniture.draw },
    {
      view: roomName.view,
      step: roomName.step,
      draw: () => roomName.draw(world),
    },
    {
      view: recalls.behind,
      step: recalls.step,
      draw: () => recalls.draw(world),
    },
    {
      view: bossName.view,
      step: bossName.step,
      draw: () => bossName.draw(world),
    },
    { view: traps.view, draw: traps.draw },
    leaves,
    createGiveView(),
    spikes,
    siege,
    things,
    { view: hero.far },
    lecterns,
    trade,
    folk,
    lying,
    candles.night,
    { view: effects.behind },
    { view: finds.back, draw: finds.draw },
    candles.back,
    { view: secrets.back },
    { view: quirks.behind },
    createAimsView(),
    createTrailView(),
    createTableclothView(),
    createKettlesView(),
    createRunawaysView(),
    { view: fun.back },
    createBedtimeView(),
    createLastSupperView(),
    foes,
    createSnufferView(),
    createTrayView(),
    conjured,
    friend,
    { ...geese, draw: (_run, alpha) => geese.draw(alpha) },
    { view: moonrise.view, step: moonrise.step, draw: moonrise.draw },
    candles.over,
    // All but what comes after it is dark for a moment, as the hero is hit.
    { view: blame.dark },
    // The hero, and whoever is about to strike, are before all that a blow throws up.
    { view: quirks.sparks },
    { view: finds.along },
    {
      view: effects.front,
      step: (now) => effects.step(now, seen),
      draw: (_run, alpha) => {
        effects.front.alpha = 1 - SPARKS_HOLD_BACK * foes.warns()
        effects.draw(alpha)
      },
    },
    { view: foes.over },
    { view: lucky.head },
    { view: wild.behind },
    { view: shots.view },
    createThornsView(hands.comfort),
    {
      ...secrets,
      step: (now) => secrets.step(now, seen, roomName.isShown()),
    },
    { view: furniture.between },
    { view: tricks.behind },
    { view: worn.behind },
    { view: aura.back, step: aura.step, draw: aura.draw },
    {
      ...haste,
      draw: (now, alpha) => haste.draw(now, alpha, hero.spots().back),
    },
    { view: kin.rope },
    { view: kin.riders },
    { view: carried.behind, step: carried.step },
    hero,
    {
      view: carried.glints,
      draw: (now, alpha) => carried.draw(now, alpha, hero.spots().back),
    },
    { view: lucky.carried },
    { view: foes.before },
    {
      view: worn.before,
      draw: (now, alpha) => worn.draw(now, alpha, hero.spots()),
    },
    {
      view: tricks.before,
      draw: (now, alpha) => tricks.draw(now, alpha, hero.spots()),
    },
    candles.front,
    { view: aura.front },
    sweep,
    createPrizeView(),
    { ...cleared, step: (now) => cleared.step(now, seen) },
    gifts,
    {
      view: finds.front,
      draw: (now) => finds.wear(now, hero.spots()),
    },
    {
      view: quirks.before,
      step: quirks.step,
      draw: (now, alpha) => quirks.draw(now, alpha, hero.spots(), seen),
    },
    { view: furniture.front },
    { view: traps.front },
    // What hurts is over all that is the hero's, and over whatever stands there.
    { view: foes.told },
    {
      view: shots.hot,
      step: shots.step,
      draw: (now, alpha) => shots.draw(now, alpha, seen),
    },
    {
      view: blame.sign,
      step: (now) => blame.step(now, (hurt) => shots.blame(now, hurt)),
      draw: (now, alpha) => blame.draw(now, alpha, seen),
    },
    { view: greeting.view, step: (now) => greeting.step(now, seen) },
    createLordSays(),
    { view: recalls.front },
    {
      view: lucky.said,
      step: lucky.step,
      draw: (now, alpha) => lucky.draw(now, alpha, hero.spots().back, seen),
    },
    { view: folk.words },
    homeward,
    createBellWords(hands),
    {
      view: wild.before,
      step: wild.step,
      draw: (now, alpha) => wild.draw(now, alpha, seen),
    },
    {
      view: kin.front,
      step: kin.step,
      draw: (now, alpha) => kin.draw(now, alpha, seen),
    },
    { view: fun.front, step: fun.step, draw: fun.draw },
  ]
  /**
   * What is as bright and as large as a foe, and is nobody to fight: each goes back into
   * the dusk as far as this while there is a fight.
   */
  const bystanders = [
    [deeper.view, 1],
    [lordDoors.view, 1.15],
    [exits.view, 0.6],
    [lecterns.view, 1],
    [laundry.view, 1],
    [lying.view, 0.5],
    [trade.view, 0.7],
    [folk.view, 0.5],
  ] as const
  /** And what the hero brings along, which is never as bright as who is fought. */
  const brought = [
    conjured.view,
    finds.back,
    finds.along,
    quirks.behind,
    quirks.before,
  ]
  /** How much light there is in the castle: next to none once the hero falls. */
  let lit = 1
  // By these names `clear.ts` and `why.ts` in `scripts/film/` take them away, to see
  // what is behind them.
  for (const [name, one] of [
    ["foes", foes.view],
    ["foes over", foes.over],
    ["foes over", foes.told],
    ["hero", hero.view],
    ["own knack", hero.far],
    ["own spell", conjured.view],
    ["own finds", finds.back],
    ["own finds", finds.along],
    ["own finds", finds.front],
    ["own quirks", quirks.behind],
    ["own quirks", quirks.sparks],
    ["own quirks", quirks.before],
    ["own light", effects.behind],
    ["sparks", effects.front],
    ["shots", shots.hot],
    ["traps", traps.view],
    ["traps", traps.front],
    ["furniture", furniture.view],
    ["furniture", furniture.between],
    ["furniture", furniture.front],
    ["spikes", spikes.view],
  ] as const) {
    one.label = name
  }
  const world = new Container({ children: layers.map(({ view }) => view) })
  const edge = new Container({
    children: [
      hud.view,
      kin.faces,
      plate.view,
      siege.banner,
      secrets.page,
      folk.slate,
      story.view,
    ],
  })
  /** The room, from the world outside to what is nearer than the hero. */
  const scene = new Container({
    children: [room.castle, room.back, world, room.fall, room.front],
  })
  const run = new Container({
    children: [scene, room.note, iris.view, veil, edge],
  })
  root.addChild(run, screens.view)

  /** Has all painted that is seen first in a run. */
  const prepare = (next: Run) => {
    room.prepare(next)
    furniture.prepare(next)
    traps.prepare(next)
    foes.prepare(next)
    quirks.prepare(next)
    hud.prepare()
    hero.prepare(next)
  }

  /**
   * The run that is shown, for how many steps it was, and whether the hero has come into
   * it from the part before. One may also go on with a run in the middle of it.
   */
  let shown: { run: Run | null; steps: number; isDeeper: boolean } = {
    run: null,
    steps: 0,
    isDeeper: false,
  }
  /** Since when a run waits for its first room, in milliseconds. */
  let waitsSince: number | null = null
  const isUnready = (screen: Screen) => {
    const isNew =
      screen.name === "run" && (screen.run !== shown.run || shown.steps <= 1)
    if (!isNew) {
      waitsSince = null
      return false
    }
    const { isDeeper } = shown
    if (waitsSince === null && isDeeper) prepare(screen.run)
    waitsSince ??= performance.now()
    const waited = performance.now() - waitsSince
    // The page between two parts is there to be read, however fast the painting is.
    if (isDeeper && waited < PASSAGE_MS) return true
    return waited < LONGEST_WAIT_MS && !room.isReady(screen.run)
  }
  const isWaiting = (screen: Screen) =>
    screen.name === "run" && !screen.isPaused && isUnready(screen)
  /** The page on which the room of the next run was last asked for. */
  let preparedOn: Screen["name"] | null = null
  /** The run whose first room is being painted before it begins. */
  let foreseen: Run | null = null

  return {
    isWaiting,
    sideOf({ x, y }, { hero }) {
      const place = new Point()
      app.renderer.events.mapPositionToPoint(place, x, y)
      const away = world.toLocal(place).x - hero.x
      return Math.abs(away) < hero.width / 2 ? 0 : away < 0 ? -1 : 1
    },
    restore: room.restore,
    step(screen) {
      if (screen.name !== "run" || screen.isPaused) return
      const { run: now } = screen
      gifts.bring(now, screen.bought)
      if (now !== shown.run) {
        const isDeeper = shown.run !== null && shown.run.passing !== null
        shown = { run: now, steps: 0, isDeeper }
      }
      shown.steps += 1
      if (shown.steps <= 2) {
        veil.alpha = 1
        veil.visible = true
        turns.begin()
      }
      const isPeace = isWon(now.rooms[now.at]) && !isHuntedHere(now)
      turns.step(isPeace || !!now.ending)
      veil.alpha *= VEIL_FADE
      if (veil.alpha < 0.02) veil.visible = false
      // When the hero falls, only its own glass still glows.
      lit = 0.1 + 0.9 * castleLight(now)
      const light = Math.round(255 * lit)
      for (const { view } of [
        entrance,
        lessons,
        furniture,
        { view: furniture.between },
        { view: furniture.front },
        traps,
        { view: traps.front },
        leaves,
        spikes,
        siege,
        things,
      ]) {
        view.tint = light * 0x10101
      }
      const onFoes = Math.round(255 * (0.1 + 0.9 * foesLight(now)))
      foes.view.tint = onFoes * 0x10101
      foes.over.tint = onFoes * 0x10101
      // The room is lit by what stands in it.
      furniture.step(now)
      traps.step(now, roomName.isShown())
      flashes.step()
      room.step(now, [...furniture.lights(), ...traps.lights()])
      for (const { step } of layers) step?.(now)
      oomph.step(now)
      iris.step(now)
      plate.step(now)
      hud.step(now, seen)
      story.step(now, seen)
    },
    draw(game, alpha) {
      const { screen } = game
      homeward.know(game.legacy)
      const isInRun = screen.name === "run" && !isWaiting(screen)
      paintAhead(app.renderer, isInRun ? "run" : "page")
      // After a long wait, it goes on from where it was.
      const seconds = Math.min(0.25, app.ticker.elapsedMS / 1000)
      const isEnding = screen.name === "summary" && !screens.isCovering()
      // The title's own window is what everybody waits for first, and the last
      // room stays until the page that comes over it hides it. To look ahead takes
      // a while, which would be seen while a page turns. Only whoever hurries past
      // the title would wait for it.
      const isNew = screen.name !== preparedOn
      const isTime = preparedOn === null || screens.isOpen(screen)
      if (isNew && isTime && screens.isPainted(screen)) {
        preparedOn = screen.name
        const next = game.foresee()
        if (next) prepare(next)
        foreseen = next
      }
      if (foreseen && (screen.name === "run" || room.isReady(foreseen))) {
        foreseen = null
        screens.paintOthers()
      }
      sendNext(app.renderer)
      room.load(app.renderer, isWaiting(screen))
      const stays = isWaiting(screen)
      // While it waits it isn't drawn, but its glass is what is painted first.
      run.visible = screen.name === "run" || isEnding
      run.renderable = screen.name !== "run" || !isUnready(screen)
      if (screen.name === "run" && !screen.isPaused) {
        const shaken = effects.shake()
        const shoved = oomph.shove(alpha)
        const x = shaken.x + shoved.x
        const y = shaken.y + shoved.y
        const pixels = root.scale.x * app.renderer.resolution
        const camera = room.draw(screen.run, alpha, pixels)
        seen = {
          x: camera.x - STAGE_WIDTH / 2 / camera.scale,
          y: camera.y - STAGE_HEIGHT / 2 / camera.scale,
          scale: camera.scale,
        }
        const ending = room.ending(screen.run, alpha)
        scene.position.set(ending.x + x, ending.y + y)
        scene.scale.set(ending.scale)
        world.scale.set(camera.scale)
        world.position.set(
          STAGE_WIDTH / 2 - camera.x * camera.scale,
          STAGE_HEIGHT / 2 - camera.y * camera.scale,
        )
        makeClearer(hands.comfort.hasThorns)
        const held = room.held()
        furniture.hold(held)
        things.hold(held)
        for (const [one, part] of bystanders) one.tint = heldTint(held * part)
        // The halls of lords don't hold back, and this does there too.
        const isOn = !isWon(screen.run.rooms[screen.run.at])
        const own = Math.max(held, isOn ? holdsBack() : 0) * OWN
        for (const one of brought) one.tint = heldTint(own, lit)
        entrance.draw(screen.run, alpha, game.legacy)
        for (const { draw } of layers) draw?.(screen.run, alpha)
        iris.draw(screen.run, alpha, seen)
        hud.draw(game, seconds, seen)
        plate.draw()
        edge.alpha = edgeLight(screen.run, alpha)
        edge.visible = edge.alpha > 0
      }
      showCursor(
        screen.name !== "run" ||
          screen.isPaused ||
          !!screen.run.finds.offer ||
          !!screen.run.folk.talk ||
          hands.device().hasMouse,
      )
      // The last page stays until there is something to see behind it.
      screens.draw(game, seconds, stays)
    },
  }
}
