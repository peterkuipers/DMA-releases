# Release notes

## 2026-12-06-13 — live-try release (a restart is shown while DMA picks the run up)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `508f6576`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-06-12:
- After a restart the run line shows "DMA is starting up again" with a moving bar, the steps as they are done (game
  loaded, island read, star read, run taken up) and how long it has been going; the same in short on the home console.
- The run is taken up as soon as the game, the island and the star are read, instead of after a fixed 90 seconds.
- The phase strip shows the phase the run is in while it is taken up, instead of all grey.
