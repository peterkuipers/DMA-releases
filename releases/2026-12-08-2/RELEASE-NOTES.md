# Release notes

## 2026-12-08-2 — live-try release (losses count only where a later attack needs them)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `e8c66091`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-08:
- The troop check per general: a general needs what his later attacks need plus the maximum losses of his own
  earlier attacks. Losses in a general's last attack, or of a general who does not attack again, no longer count.
- A shortage names the general, the unit and how many, e.g. "Ali short 40 Swordsman (peak 140, load 100)".
