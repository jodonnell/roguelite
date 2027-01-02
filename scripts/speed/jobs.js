/*
 * Put into the page before the game, by `npm run speed start`. It notes what each other
 * thread is given to do, and from when to when it was at it: `window.threadJobs`.
 */
;(() => {
  const clock = performance.now.bind(performance)
  const jobs = []
  // The game says so once it can be used.
  new MutationObserver((_, watching) => {
    if (!document.documentElement?.dataset.started) return
    performance.mark("game started")
    watching.disconnect()
  }).observe(document, { attributes: true, subtree: true })
  window.threadJobs = jobs
  const nameOf = (job) => {
    if (typeof job === "string") return `page ${job}`
    if (job?.kind) return `room ${job.kind}`
    if (job && "isPacked" in job) return job.isPacked ? "unpack" : "pack"
    return job?.frequency || job?.pitch ? "sound" : "figure"
  }
  window.Worker = class extends Worker {
    postMessage(job, ...rest) {
      const one = { name: nameOf(job), asked: clock(), done: null }
      // One thread does one thing after the other.
      const before = this.lastJob
      this.lastJob = one
      jobs.push(one)
      const end = () => {
        if (one.done !== null || (before && before.done === null)) return
        one.done = clock()
        one.from = Math.max(one.asked, before?.done ?? 0)
        this.removeEventListener("message", end)
      }
      this.addEventListener("message", end)
      super.postMessage(job, ...rest)
    }
  }
})()
