# DMA — Drunken Miner Auto (tester releases)

The name DMA is an acknowledgement to the writer of Drunken Miner. That script is the cause of this development.
DMA is a set of userscripts for *The Settlers Online* client (tso_portable). This repository only holds the
**tester releases**; the source is developed elsewhere.

## Latest release

**2026-12-09-7** — [download the zip](releases/2026-12-09-7/tester-2026-12-09-7.zip) (open the file, then **Download raw file**) ·
[release notes](releases/2026-12-09-7/RELEASE-NOTES.md)

## Install

1. Download the zip of the latest release (above).
2. Close the game client.
3. Unpack the zip and copy the files from `userscripts/` into
   `%LOCALAPPDATA%\tso_portable\userscripts\` (back up your current files first).
4. Start the client. The DMA console is under **Tools → DMA Console**.

The full guide is in `docs/01-install.md` inside the zip.

## Update

From 2026-12-09-7 on, DMA updates itself: **Tools → DMA Update** checks for a new release every 6 hours (or press
**Check now**) and installs it after your click, on your home island. Restart the client to run it. Your settings
(`dma-policy.json`) are kept. On an older release, repeat the install above once.

## Feedback

Open an issue in this repository, or tell us in the guild chat. Mention the release version and, if you can, attach
`dma-adv-status.json` or the console log.
