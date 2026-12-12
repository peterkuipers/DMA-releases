# DMA 2026-12-12 — tester pack (interim release)

Improvements since 2026-12-10:

**You decide whether DMA may restart your client**
- DMA restarts the game client only when you allow it: **RULES → Restart: DMA may restart the game client**
  (`control.selfRestart.on`, **off** by default). This now covers every restart DMA does, including the one after an
  adventure that stays open when it is finished.
- Switched off, DMA never closes your client. When a finished adventure stays open, DMA asks you to close it in the
  quest book and goes on as soon as you have.
- Switched on, DMA starts the client program next to your running client. If your client is somewhere else, set its
  full path in **RULES → Restart: the game client program to start** (`control.restart.client`). When that program is
  not found, DMA does not restart and your client keeps running.

**EVENT page**
- The building table on the EVENT page shows its numbers in units per day.

**Model view**
- The model tree on the console shows, for every check, which game facts it reads and where they come from, and links
  to the swimlane (BPMN) view.

**Test advice:** run an adventure with your own Mundane as before. Leave the restart off unless you want it: your client
should no longer close by itself. If DMA says a finished adventure is still open, close it in the quest book and watch
the run go on.
