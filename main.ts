import "./style.css"
import { createStage } from "./src/draw/stage"

await createStage()
document.documentElement.dataset.started = "true"
