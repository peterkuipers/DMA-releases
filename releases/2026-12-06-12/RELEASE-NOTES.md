# Release notes

## 2026-12-06-12 — live-try release (a troop shortage holds the start and is trained)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `81bbb15a`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-06-11:
- The troops a version needs are checked against what the Mundane shows is lacking. A shortage keeps the adventure from
  being started; the run waits and shows why, with a stop.
- A shortage is trained: the troop manager first unloads troops from generals that are idle at home, then orders the
  rest at the barracks, without ordering the same troops twice.
- A run already under way whose load set lacks troops gets them trained too, and goes on once the Mundane shows them.
- A load set left open from an earlier release no longer blocks sending the generals.
