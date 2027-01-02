import "./style.css"
import { chooseClearWay } from "./src/draw/clear"
import { zoomIn } from "./src/draw/camera"
import { hasWebGL, showNeedsWebGL } from "./src/draw/needsWebGL"
import { startPainting } from "./src/draw/pages/painter"
import { titleIn } from "./src/draw/pages/titles/asked"
import { createLostPad } from "./src/draw/lostPad"
import { createStage } from "./src/draw/stage"
import { createView } from "./src/draw/view"
import { createVolumeView } from "./src/draw/volume"
import { growWords, sharpenWords } from "./src/draw/words"
import { createBindings } from "./src/session/bindings"
import { createButtons } from "./src/session/buttons"
import { createComfort } from "./src/session/comfort"
import {
  createCounting,
  isToBeCounted,
  openCounter,
} from "./src/session/counting"
import { dayOf } from "./src/session/day"
import { createDebugDesk } from "./src/session/debug"
import { createFullScreen } from "./src/session/fullScreen"
import { funStorage, heroAsked } from "./src/session/fun"
import { createGame } from "./src/session/game"
import { askForNames, createKeyNames } from "./src/session/keyNames"
import { kinFrom, kinStorage } from "./src/session/kin"
import { createLoop } from "./src/session/loop"
import { createMenu } from "./src/session/menu"
import { createQuit } from "./src/session/quit"
import { download, sendToFolder } from "./src/session/replay/handOver"
import { createRecorder } from "./src/session/replay/recorder"
import {
  chooseOomph,
  createLongStop,
  oomphIn,
  oomphStorage,
} from "./src/session/oomph"
import { openReplayStore } from "./src/session/replay/store"
import { createRumble } from "./src/session/rumble"
import { openStorage } from "./src/session/storage"
import { createVolume } from "./src/session/volume"
import { wildIn, wildStorage } from "./src/session/wild"
import { isFunName } from "./src/sim/fun/fun"
import { goToHall } from "./src/sim/hidden/lay"
import { createSound } from "./src/sound/sound"

/** Lights the next window of the load screen. See `index.html`. */
const tellLoaded = (parts: 1 | 2 | 3) => {
  document.documentElement.dataset.loaded = `${parts}`
}

const startGame = async () => {
  tellLoaded(1)
  const version =
    document.querySelector<HTMLMetaElement>("meta[name=version]")?.content ??
    "unknown"
  const query = new URLSearchParams(location.search)
  startPainting(version, titleIn(query))
  const stage = await createStage(() => tellLoaded(2))
  tellLoaded(3)
  const volumeView = createVolumeView()
  const storage = openStorage()
  const replays = openReplayStore()
  const recorder = createRecorder({
    version,
    now: Date.now,
    keep(replay) {
      replays.keep(replay)
      sendToFolder(replay)
    },
  })
  const today = () => dayOf(new Date())
  const seed = Number(query.get("seed") ?? Date.now())
  const wanted = query.has("debug") ? query.get("fun") : null
  const fun = isFunName(wanted) ? wanted : null
  const wild = wildIn(query)
  const kin = kinFrom(query)
  const oomph = oomphIn(query)
  chooseOomph(oomph)
  const stopLonger = oomph && query.has("stop") ? createLongStop() : null
  const storageOfIdea = () => {
    if (fun) return funStorage(storage, fun, seed)
    if (wild) return wildStorage(storage, wild, seed)
    if (kin) return kinStorage(storage, kin, seed)
    return oomph ? oomphStorage(storage, seed) : storage
  }
  const game = createGame({
    storage: storageOfIdea(),
    seed,
    wild,
    kin,
    today,
    // What is only tried out isn't written down.
    recorder: fun || wild || kin || oomph ? undefined : recorder,
    ...(fun && { fun: { name: fun, hero: heroAsked(query.get("hero")) } }),
    // Written there by vite.config.ts.
    version:
      document.querySelector<HTMLMetaElement>("meta[name=rules]")?.content,
  })
  const bindings = createBindings(storage)
  const names = createKeyNames(storage)
  void askForNames(names.learnAll)
  const buttonReader = createButtons({ bindings, names })
  const volume = createVolume(storage)
  const comfort = createComfort(
    storage,
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const isCounted = comfort.isCounted && isToBeCounted(location)
  const counting = createCounting({
    comfort,
    storage,
    today,
    send: isCounted ? openCounter() : () => {},
  })
  const fullScreen = createFullScreen(game.goAway)
  const rumble = createRumble({ comfort, pad: buttonReader.pad })
  const debug = createDebugDesk(storage)
  const menu = createMenu({
    debug,
    tryOut: game.tryOut,
    volume,
    comfort,
    bindings,
    fullScreen,
    quit: createQuit(game.leave),
    setListener: buttonReader.setListener,
    showRumble: rumble.show,
    open: game.open,
    saveRuns(onSaved) {
      recorder.flush()
      void replays.all().then((runs) => {
        if (runs.length > 0) download(runs, today())
        onSaved(runs.length)
      })
    },
  })
  // To try how much nearer is best, also on the live site.
  zoomIn(Number(query.get("zoom") ?? 1.2))
  if (query.has("debug")) chooseClearWay(query.get("foes"))
  const view = createView(
    stage,
    {
      device: buttonReader.device,
      press: buttonReader.press,
      choose: game.choose,
      volume,
      menu,
      debug,
      comfort,
      bindings,
      nameOf: names.nameOf,
      fullScreen,
    },
    game.legacy.family.length > 0,
    titleIn(query),
  )
  const lostPad = createLostPad(buttonReader.device)
  stage.root.addChild(volumeView.view, lostPad.view)
  const sound = createSound(game, volume, menu, bindings)

  const goUnderTheBed = () => {
    if (game.screen.name === "run") goToHall(game.screen.run)
  }
  let isToGo = query.has("debug") && query.has("bed")

  const loop = createLoop({
    step() {
      const { screen } = game
      const isPaused = screen.name === "run" && screen.isPaused
      const isOnPage =
        screen.name !== "run" ||
        isPaused ||
        menu.page !== null ||
        // The cards are chosen as on any page, and so is what is said to somebody.
        screen.run.finds.offer !== null ||
        screen.run.folk.talk !== null
      const pressed = buttonReader.read(isOnPage)
      // Not every browser says so when a gamepad goes.
      if (buttonReader.isPadLost()) game.goAway()
      volume.step(pressed, isPaused && !menu.page)
      const buttons = menu.step(pressed, screen)
      if (screen.name === "run") screen.run.help = comfort.help
      if (screen.name !== "run") isToGo = query.has("debug") && query.has("bed")
      else if (isToGo && !view.isWaiting(screen)) {
        isToGo = false
        goUnderTheBed()
      }
      if (!view.isWaiting(screen)) {
        const aim = buttonReader.aim()
        const isAiming = aim && screen.name === "run"
        game.step(buttons, isAiming ? view.sideOf(aim, screen.run) : 0)
        if (game.screen.name === "run") stopLonger?.(game.screen.run)
        view.step(game.screen)
        rumble.step(game)
        counting.step(game, buttons)
      }
      sound.step(game, buttons)
    },
  })
  const { app } = stage
  const context = app.canvas.getContext("webgl2")
  let isSeen = false
  app.ticker.add(() => {
    // The load screen goes once there is a picture below it: that is in the second frame.
    if (isSeen) document.documentElement.dataset.shown ??= "true"
    isSeen = true
    // A frame may come before it is told below that the card is gone.
    app.stage.visible = !context?.isContextLost()
    if (!app.stage.visible) return
    // Pixi would never draw again after a single error.
    try {
      loop.advance()
      view.draw(game, loop.alpha())
      growWords(comfort.words)
      const { resolution } = app.renderer
      sharpenWords(resolution * Math.max(1, stage.root.scale.x))
      volumeView.draw(volume, game.screen)
      volumeView.view.visible &&= !menu.page
      const seconds = Math.min(0.1, app.ticker.elapsedMS / 1000)
      lostPad.draw(buttonReader.isPadLost(), game.screen, seconds)
    } catch (error) {
      reportError(error)
    }
  })
  loop.start()
  // Another window is used, or a gamepad was pulled out.
  for (const type of ["blur", "gamepaddisconnected"]) {
    window.addEventListener(type, game.goAway)
  }

  // The page may never come back from either of these.
  window.addEventListener("pagehide", recorder.flush)
  document.addEventListener("visibilitychange", recorder.flush)

  // The graphics card may be taken away for a while, as when a laptop wakes up.
  // Nobody can see then, and what is made meanwhile would stay broken.
  app.canvas.addEventListener("webglcontextlost", () => {
    app.stop()
    loop.stop()
  })
  app.canvas.addEventListener("webglcontextrestored", () => {
    // Pixi believes that some pictures are still there, and shows them black.
    app.renderer.resetState()
    view.restore()
    app.start()
    loop.start()
  })

  // With ?debug the game can be looked into and changed from the console.
  if (query.has("debug"))
    Object.assign(window, { game, menu, comfort, bindings, goUnderTheBed })
  document.documentElement.dataset.started = "true"
}

try {
  if (hasWebGL()) await startGame()
  else showNeedsWebGL()
} catch (error) {
  document.documentElement.dataset.failed = ""
  throw error
}
