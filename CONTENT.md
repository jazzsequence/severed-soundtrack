# Editing site content

The band itself (name, tagline, description, genre, footer line, social links, which sections exist, type choices and the colour palette) is
`band.config.json`; after changing the palette run `pnpm theme`. Everything below is content.

## In P1 (no code change needed)

Sign in at `/p1` and edit these pages in the visual editor. Changes go live when published. Pages are cached for up to a day: publishing from the editor refreshes that page at once, but only if you opened the editor on the same address visitors use; a change made any other way, such as through the P1 MCP, shows within a day. To refresh a page without changing it, open it in the editor and publish again.

| Page | What you edit | Blocks |
|---|---|---|
| `/` | The hero, the tour preview, the albums section | Hero, Tour preview, Section heading, Album grid |
| `/tour` | Tour dates. Add, change or remove shows; each gets a ticket page automatically | Page heading, Tour dates |
| `/listen` | The intro. The albums and their songs come from the catalog, and so does the text under each album until you type your own over it on the page | Page heading, Album with tracks |
| `/albums`, `/albums/<album>` | Headings and text around each album, typed on the page. Cover, year and songs come from the catalog, and so does the text under the album's title until you type your own over it there (clear it to go back; search results and link previews keep using the catalog's text) | Album header, Track list, Album grid, Image gallery |
| `/lyrics` | The intro. The list comes from the lyrics files | Page heading, Lyrics index |
| `/lyrics/<song>` | A page for each song: the title, who sings it and the lyrics fill in from the lyrics files, and you type the song's note above them (see "Song pages" below) | Song lyrics |
| `/press`, `/privacy` | The text, written right on the page (rich text: select text for the toolbar, which has Add link, Remove link and Clear formatting; typing `[words](https://…)` also makes a link). Pages made as Markdown keep rendering until text goes in the Article's Text field | Article |
| `/press/kit` | The press kit: one-liner, bios, quick facts, the band, photos and the download link. It exists only in P1; turning `features.pressKit` off removes its sitemap and `llms.txt` entries and its footer link, not the page | Page heading, Image gallery (Columns 1 for the wide lead photo, 3 for the grid; Vertical alignment sets where shorter pictures sit in a row), Article |
| `/about` | About text and photo (`/bio` redirects here). Click the label, title, text and button label right on the page and type; the text takes bold, italic, links and lists, no headings (the title is the heading). The photo, its description, its side, the title's heading level and the button's link are in the side panel (the button shows once its link is set there). A page made when the text was Markdown keeps rendering, and its words move into the Text field when it is opened in the editor | Image and text |
| `/merch` | Merch items, prices and images | Page heading, Merch grid |

**Catalog blocks** (Album grid, Album header, Track list, Album with tracks, Lyrics index, Tour preview) show data that lives
elsewhere: pick the album from the list and the title, cover, year and songs follow `data/albums.json`, the audio bucket
and the lyrics files. Add a song there (see "Adding a song" below) and it appears everywhere.

**Not in P1:** the ticket checkout and e-ticket, and the error pages. The per-song lyrics pages (`/lyrics/<song>`) are code
(`app/(site)/lyrics/[slug]/page.tsx`, reading the Markdown files) until a page is created for them in P1; see "Song pages" below.

`content/p1-pages/*.json` holds each page above as designed (the placeholder band's versions). They are tested against the code versions in CI,
and are the copy to rebuild a page from if one is ever damaged.

The `/init-p1-pages` skill creates all of these pages in P1 from your own content once it is in (drafts only; publishing is yours): the albums and
tour dates from `data/`, the press article from `content/press/article.md`, and a bio and an About photo (a file in `public/`, with a description) from what you give it.

Notes:
- **Tour dates:** each show has an optional **URL id**. Set it once and never change it, because ticket links use it. If left empty it is made from the city and date.
- **Pictures uploaded to P1 media:** upload the original if you like. The site asks P1 for each picture at the width its slot needs (about twice the column), so a 4000 px photo is not sent to visitors at 4000 px. A URL you paste that already has `width=...` is left as you wrote it.
- **Typing on the page:** in the editor, text blocks are edited where it will appear: click the words on the page and type (the side panel still has the same fields). An empty field shows grey placeholder words that visitors never see. Blocks edited this way: Hero, Page heading, Section heading, Buttons, Article, Image and text, Album header, Album with tracks and Track list (their titles, labels, intro text and button labels). Links, pictures, the tour and merch lists and the song lyrics are in the side panel; CLAUDE.md ("Text is edited on the canvas") has the details.
- **Always one h1:** every page needs exactly one. Use a Page heading block, or set an Image and text block's title to h1.
- **Fallback:** if P1 is unreachable, or a page is not published, every page above falls back to the code version in this repo (`data/tour.json`, `data/merch.json` and the page files under `app/(site)/`). Keep those roughly current.
- **Workstreams:** work on a P1 workstream and merge to main to publish.

### Song pages

A song with no page in P1 shows the code version: its title, who sings it and the lyrics from `content/lyrics/<song>.md`, with no note.
Each song gets a page of its own, not one shared page, because the note ("moment in the game") is different for every song and a shared
page can only hold one. If a step does not look like this in the editor, `lib/site/lyric-page.ts` and
`components/puck/band/song-lyrics-block.tsx` are the reference, and CLAUDE.md ("Song pages") says what is and is not tested.

For each song:
1. Create a page at `lyrics/<song>` through the P1 MCP (ask Claude; step 4 says why), where `<song>` is the lyrics file's name without
   `.md` (for example `lyrics/orientation`). Use a path that has never been deleted in P1: creating a page at a deleted path brings the deleted page back and the editor keeps
   calling it deleted. (That is why the track is `akumukun`, not `akumu-kun`.)
2. The page holds the **Song lyrics** block (already there on a page Claude created; otherwise add it from the block list under the
   band's name). Leave its fields as they come: `{{ lyric.title }}`,
   `{{ lyric.voice }}`, `{{ lyric.albumTitle }}` and `{{ lyric.sections }}` fill in the title, who sings it, the album and the
   lyrics. Keep `{{ lyric.sections }}` as the whole Lyrics field: it is one binding for the whole song, not one per line. The block's
   title is the page's h1, so do not add a Page heading. The breadcrumb above the page links back to the lyrics list.
3. Type the note in the block's **Moment in the game** field, right on the page. Bold, italic, links and lists work; there are no
   headings, because the title is the heading. A song with no note shows no note box.
4. The page's own song is saved with it (`slug` set to `<song>`). The public page always shows the right song, because the address
   names it; this is only for the editor, where without it the preview shows whichever song `?slug=` names (see below). The editor
   has no control for it on a song page (the "previewing with" control that normally writes it only appears on route-template pages),
   so it is set when the page is created through the P1 MCP. A page made by hand in the editor does not have it, so its editor
   preview follows `?slug=` in the address, and with no `?slug=` the lyrics fields on the canvas are empty.
5. Publish. Until then the code version shows. Publishing a song's page from the editor, opened on the address visitors use,
   refreshes that song at once; a change made any other way shows within a day.

**Watch the editor's address bar.** The editor takes the song to show from `?slug=` in its own address. If `?slug=progress-bar`
is there (left from an earlier preview on a route-template page, which writes it and keeps it when you switch pages, or typed), every
song page without a saved preview song shows that song's lyrics in the editor. The public site is not affected. If a page shows the wrong song in the editor, remove
`?slug=...` from the address.

## In this repo

Everything below is a file. Edit, commit, and open a PR.

| What | Where | Notes |
|---|---|---|
| Tour dates (fallback) | `data/tour.json` | One object per show: `id` (used in the ticket URL), `date` (YYYY-MM-DD), `city`, `venue`, `address`, optional `capacity`, `doors`, `price`, `status` (`on-sale` or `sold-out`), `lat`, `lon`. Sorted by date automatically. |
| Albums and track lists | `data/albums.json` | Each track needs `number`, `slug` and `title`. An album with no `year` is treated as unreleased and is labelled that way. An album with an empty `tracks` list shows a "nothing here yet" message. |
| Audio | Cloudflare R2 bucket | Upload `<album-slug>/<NN>-<track-slug>.m4a`. The site reads the bucket's listing when it builds a page, but P1 is not told about an upload and a page keeps the listing it was built with, so a new file shows on a page after up to a day. To show it sooner, open `/listen` and `/albums/<album-slug>` in the editor and publish each again with no changes (also any other page with a Track list or Album section block; a page with no published version in P1 has nothing to republish, so for that one use a deploy or wait for the day). The other way is a deploy. A track with no file shows "Audio unavailable". |
| Lyrics | `content/lyrics/<slug>.md` | Frontmatter: `title`, and optionally `album` (an album slug) and `track`. Each `### Label` line starts a section. A line in another language can carry a gloss after it, `(いたい) {itai | it hurts}` (romaji, then English); the line shown stays clean and the gloss is the component's to place beside it. A song with no `album` is listed under "More songs". |
| Press article | `content/press/article.md` | Plain Markdown. |
| Merch (fallback) | `data/merch.json` | `name`, `price`, `image`. |
| About (fallback) | `app/(site)/about/page.tsx` | Used only when the P1 page is unavailable. |
| Images | `public/images/` | Reference as `/images/<file>`. |

## Adding a song

1. Add it to the album's `tracks` in `data/albums.json` (or create the album).
2. Upload the audio file using the naming above.
3. Add `content/lyrics/<slug>.md` if it has lyrics. The track slug and lyric slug must match.

Songs and lyrics are independent: lyrics with no audio, or audio with no lyrics, both work.

## Images

Keep images small: JPEG, at most 1600 px wide, ideally under 300 KB. Resize before adding.
The seeded images are solid-colour placeholders in the palette (`node scripts/make-placeholder-images.mjs`); replace them with real art.
Icons and the 1200x630 social card (`public/og-default.jpg`) are generated from the band name and palette: `node scripts/make-brand-assets.mjs`.
To put the band's hero photo behind the name on the card, as most bands' links should show, add the photo under `public/images/` (the one the home page hero uses) and run
`node scripts/make-brand-assets.mjs --hero public/images/<hero-file>`. The photo is cropped to the card's shape; if that cuts the subject, say which part to keep with
`--focus <x%>,<y%>` (percentages from the top left, default `50,50`; `--focus 50,25` keeps the upper middle). Look at `public/og-default.jpg` before committing it: the name sits over a dark fade
at the foot of the photo, so keep the subject out of the bottom third. If the photo already has the name lettered into it, add `--no-name`: the card is then the photo alone, with no second copy
of the name, accent bar or dark fade on top of the lettering. Run it with the same `--hero` (and `--focus`, `--no-name`) every time: without them (and when `/init-band` re-themes the site) the card goes back to the plain one.

## Standards and discovery

| What | Where | Notes |
|---|---|---|
| Page titles, descriptions, canonical URLs, Open Graph | `lib/site/seo.ts` (`pageMetadata`) | Every page calls it; do not hand-write metadata |
| Structured data (artist, albums, events, breadcrumbs) | `lib/site/structured-data.ts` | Albums and events are built from `data/albums.json` and `data/tour.json` |
| `robots.txt`, `sitemap.xml`, `llms.txt`, manifest | `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt`, `app/manifest.ts` | Non-live Pantheon environments are blocked from indexing |
| Security headers and CSP | `next.config.ts` | `/p1` is exempt on purpose |
| `/.well-known/security.txt` | `app/.well-known/security.txt` | Set `SECURITY_CONTACT` (a `mailto:` or `https:` URL) as a Pantheon secret; 404 until it exists |
| standard.site | `data/standard-site.json` | Run `scripts/publish-standard-site.mjs` with a Bluesky handle and an **app password**, commit the file it writes |
