import { TRAP_ROOMS, testUnhurt } from "./unhurt"

// They are in three files, so that they run at once.
testUnhurt(TRAP_ROOMS.filter((_, i) => i % 3 === 1))
