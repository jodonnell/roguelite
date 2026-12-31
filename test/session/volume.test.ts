import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createVolume, MOST_VOLUME, type Volume } from "@/src/session/volume"

let saved: string | null
const storage = {
  getItem: () => saved,
  setItem: (_: string, text: string) => {
    saved = text
  },
}
const press = (
  volume: Volume,
  button: keyof Buttons,
  { times = 1, isPaused = false } = {},
) => {
  for (let i = 0; i < times; i += 1) {
    volume.step({ ...NO_BUTTONS, [button]: true }, isPaused)
    volume.step(NO_BUTTONS, isPaused)
  }
}

beforeEach(() => {
  saved = null
})

describe("the volume", () => {
  it("goes up and down by one for each press, and stays within its ends", () => {
    const volume = createVolume(storage)
    const { all } = volume.levels
    press(volume, "louder")
    expect(volume.levels.all).toBe(all + 1)
    press(volume, "louder", { times: 30 })
    expect(volume.levels.all).toBe(MOST_VOLUME)
    press(volume, "quieter", { times: 30 })
    expect(volume.levels.all).toBe(0)
  })

  it("can be set at once, as with a mouse, and turned off and on", () => {
    const volume = createVolume(storage)
    volume.set("music", 3)
    expect(volume.levels.music).toBe(3)
    expect(volume.chosen).toBe("music")
    volume.toggleMute()
    expect(volume.isMuted).toBe(true)
    volume.set("all", MOST_VOLUME)
    expect(volume.isMuted).toBe(false)
    expect(createVolume(storage).levels).toEqual(volume.levels)
  })

  it("is set for the sounds apart from the music", () => {
    const volume = createVolume(storage)
    const { all, music } = volume.levels
    volume.set("sounds", 2)
    expect(createVolume(storage).levels).toEqual({ all, music, sounds: 2 })
    // The bookmark has no row for them.
    expect(volume.chosen).toBe("all")
  })

  it("is changed by the arrows only while the game is paused", () => {
    const volume = createVolume(storage)
    const { all, music, sounds } = volume.levels
    press(volume, "right")
    expect(volume.levels).toEqual({ all, music, sounds })
    press(volume, "down", { isPaused: true })
    press(volume, "left", { isPaused: true })
    expect(volume.levels).toEqual({ all, music: music - 1, sounds })
  })

  it("is muted and heard again as it was, or when it is turned", () => {
    const volume = createVolume(storage)
    const { all } = volume.levels
    press(volume, "mute")
    expect(volume.isMuted).toBe(true)
    press(volume, "mute")
    expect(volume.isMuted).toBe(false)
    expect(volume.levels.all).toBe(all)
    press(volume, "mute")
    press(volume, "quieter")
    expect(volume.isMuted).toBe(false)
  })

  it("is the same when the game is opened again", () => {
    const volume = createVolume(storage)
    press(volume, "quieter", { times: 2 })
    press(volume, "mute")
    const again = createVolume(storage)
    expect(again.levels).toEqual(volume.levels)
    expect(again.isMuted).toBe(true)
  })

  it("begins anew if what was kept makes no sense", () => {
    const { levels } = createVolume(storage)
    for (const nonsense of ["{", "null", '{"all":-4,"music":"loud"}']) {
      saved = nonsense
      expect(createVolume(storage).levels).toEqual(levels)
    }
  })
})
