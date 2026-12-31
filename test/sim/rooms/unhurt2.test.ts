import { TRAP_ROOMS, testUnhurt } from "./unhurt"

// They are in two files, so that the two run at once.
testUnhurt(TRAP_ROOMS.filter((_, i) => i % 2 === 1))
