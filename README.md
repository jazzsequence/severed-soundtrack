# Severed Soundtrack

A rock opera, still being written, sung by whoever was in the room.

Severed Soundtrack is an out-of-game rock opera for a Mage: the Ascension chronicle set in the 1990s Bay Area. Each track is sung by a character or a narrator, and comes with a note on the moment of play it belongs to.

_This is a fictional act; nothing here is a real band, show or release._

Built with Next.js 16, edited with [P1](https://content.pantheon.io) and Puck, and hosted on Pantheon (`severed-soundtrack`). Live at https://severedsoundtrack.jazzsequence.com.

## Working on it

| Command | Purpose |
|---|---|
| `pnpm install` | Install (Node per `.nvmrc`, pnpm) |
| `pnpm dev` | Development server (copy `.env.example` to `.env` first; it regenerates the theme) |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` | Checks required before a change |
| `pnpm build`, `pnpm test:e2e` | Production build, then axe, keyboard and navigation tests against it |
| `pnpm theme` | Regenerate the theme after changing the palette in `band.config.json` |
| `pnpm storybook` | The design system |

- **Hosting, secrets and the first deploy** are in [SETUP.md](SETUP.md).
- **The band itself** (name, tagline, sections, type, palette, hosting) is `band.config.json`.
- **Content** (albums, tour dates, merch, lyrics, press) is files in `data/` and `content/`, plus pages edited in P1: see [CONTENT.md](CONTENT.md).
- **Architecture, workflows and the reasons behind them** are in [CLAUDE.md](CLAUDE.md).
