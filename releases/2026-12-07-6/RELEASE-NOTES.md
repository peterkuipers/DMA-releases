# Release notes

## 2026-12-07-6 — live-try release (maximum losses, Analyse feedback)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `1c48fd71`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-07-5:
- The troops of a run are the peak need plus the maximum losses of every attack before it, from DMA's own battle
  simulator (min/max/average per attack, the maximum is taken). No extra margin; the margin setting is gone.
- An attack that cannot be simulated counts its whole army, and the row says which one and why.
- Analyse shows at once that it is working ("simulating... (k of n)") and then its result on the row itself.
- A version with one Mundane shows "1 template" (the load DMA builds itself is no longer counted).
- The simulation runs in small slices in the background, and only again when its inputs change.
