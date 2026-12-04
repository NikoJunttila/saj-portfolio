# SAJ portfolio site redesign

Date: 2026-12-02
Status: approved 2026-12-02

Reference images are in `2026-12-02-site-redesign-assets/` next to this file:

| File | What it is |
|------|------------|
| `mockup-commissions.png` | The artist's mockup of the new landing (commission) page |
| `mockup-portfolio.png` | The artist's mockup of the Portfolio page with the dropdown box |
| `hero-comm-sheet-1024.png` | The commission sheet artwork (downscaled copy, 1024 px wide) |
| `logo-camera-1000.png` | The camera logo (pixel art, transparent background) |
| `background-1024.png` | The blurred red/green background image (downscaled copy) |
| `artist-background-reply.png` | The artist's answer on how the background is used |

## Intent

The artist the site is for (SAJ) sent a redesign of the whole public site.
They want the site to be their commission sheet first: a visitor lands on
prices and how to order, not on a marketing home page. The look moves from
the current pixel-font dark theme to the artist's own palette, a serif font
and their own artwork as the page furniture.

## Goals

- The landing page `/` is the commission page from `mockup-commissions.png`.
- "Gallery" becomes "Portfolio", filterable by category and year through a
  dropdown box, as in `mockup-portfolio.png`.
- One fixed look: no day/night mode.
- The artist can change the landing page's images and texts from the admin
  without a redeploy (prices are painted into the artwork, so swapping the
  image is how prices change).
- Old URLs keep working.

## Non-goals

- No redesign of admin screens beyond what the new theme changes for free
  and the new fields listed below.
- No real About content yet. The artist said it is not important now.
- No changes to the `commissions` collection, its admin screens or data.
- No contact form. Ordering happens on Ko-fi, Instagram DM or email.

## Anti-goals

- Effects that compete with the artwork. The art is the focus; motion stays
  slow and quiet.
- Text placed over the hero artwork. The sheet must stay readable as drawn.
- A portfolio that looks empty or broken while works are still untagged.

## Constraints

- SvelteKit 2, Svelte 5 (runes), Tailwind 4, Skeleton 4, PocketBase JS
  client, deployed with `adapter-vercel`. All data is fetched client-side
  from PocketBase (`src/lib/pocketbase.ts`).
- The PocketBase schema is not in the repo. Schema changes are done by the
  site owner (Niko) in the PocketBase admin UI, except `home_content`, which
  the site creates itself from `/admin/frontpage`.
- Palette, exactly four colours:
  - green `#9EBDB8`
  - dark `#23160E`
  - red `#D64646`
  - light `#F3F3F3`
- Font: Calisto MT. It is a commercial font that ships with Windows/Office
  and is not installed on phones, Macs or Linux, and we hold no web licence.

## Approaches

1. **New theme, rewritten public pages (chosen).** Keep SvelteKit, Tailwind
   and Skeleton. Replace the theme with one built from the palette, remove
   dark mode, rewrite the layout, landing page and Portfolio. Admin keeps
   working because it still uses Skeleton classes.
2. **Hand-written CSS for the public site, Skeleton only in admin.** Closest
   match to the mockup, but two styling systems to maintain and an admin
   that looks unrelated to the site.
3. **Fresh project.** Cleanest result, but throws away working admin,
   lightbox and infinite scroll for nothing the artist would see.

Niko picked 1: it gets the look without discarding working parts.

## Design

### Routes

| Route | After |
|-------|-------|
| `/` | Commission page (new landing page) |
| `/portfolio` | The gallery, renamed, with the filter dropdown |
| `/about` | Placeholder page |
| `/commissions` | Redirects to `/` |
| `/commissions/[id]` | Redirects to `/` (page removed) |
| `/gallery` | Redirects to `/portfolio` |
| `/contact` | Redirects to `/#order` |
| `/admin/**` | Unchanged, except the items under "Admin" below |

Redirects are permanent (308). The public completed-commissions grid and
its detail page are removed (Niko's decision); the `commissions` collection
and `/admin/commissions/**` stay as they are.

### Shared layout

Header (dark `#23160E`, sticky):

- Left: the camera logo inside a light circle, then "SAJ". Both link to `/`.
- Right: `Commissions` (`/`), `Portfolio` (`/portfolio`), `Contact`
  (`/#order`), `About` (`/about`). Light text; the current page's link is
  red `#D64646`. `Contact` is never shown as active.
- Commissions open/closed pill directly after the nav links: a dot plus
  "Commissions open" (green `#9EBDB8` dot) or "Commissions closed" (red
  dot). It links to `/#order`. Data source is unchanged: the `settings`
  collection's `commissions_open`, with the existing realtime subscription.
  (Placement is our call; the artist asked us to find a handy spot.)
- When logged in, the existing admin links and Logout still appear.
- The theme toggle is removed.
- Mobile: logo, "SAJ" and a short OPEN/CLOSED pill on the left, hamburger on
  the right opening the four links (and admin links when logged in).

Footer: a plain dark `#23160E` band as in the mockup. It keeps the small
Instagram and Ko-fi icons and the "website created by" credit in light,
low-contrast text. (Keeping these is our call; the mockup shows an empty
band.)

Body background is light `#F3F3F3`, text dark `#23160E`.

Page `<title>` stays "SAJ Art Commissions". The existing meta description
and Open Graph tags stay; the analytics script in `app.html` stays.

### Theme

- `theme.css` is replaced by a Skeleton theme derived from the palette:
  primary = red, secondary = green, surface = the dark-to-light range
  between `#23160E` and `#F3F3F3`. Success uses the green, error the red.
- Dark mode is removed: no `data-mode` switching, no `dark:` classes left
  in public pages, no `localStorage` mode. Admin pages render in the single
  light theme; any admin screen that becomes unreadable is fixed, nothing
  more.
- The Pixel Operator font is no longer used and its file is removed.
- Font stack for everything: `'Calisto MT', <fallback serif>, Georgia,
  serif`. The fallback is a free old-style serif self-hosted with the site
  (our call: Libre Caslon Text; the builder may pick a closer match after
  comparing against the mockup).
- `Calisto-MT_9070.ttf` sits untracked in the repo root. It is the
  Monotype desktop font with no web licence, so it is never served or
  committed (Niko's decision, 2026-12-02); it is added to `.gitignore` and
  used only locally to compare fallback candidates. Visitors with Calisto
  MT installed see it through the font stack; everyone else sees the
  hosted fallback.

### Background

One image (`background-1024.png`; the full-size original should replace the
downscaled copy when the artist sends it), used two ways, per the artist:

- **Commission page:** a full-width band directly under the header. The
  hero artwork sits centred on top of it with the background visible all
  around. The band's bottom edge blends softly into the light body.
- **Portfolio page:** starts under the header behind the top of the grid
  and fades out downward into the light body with an uneven, dripping edge
  as in the mockup, not a straight gradient.
- **About and other public pages:** same treatment as Portfolio, shorter.

Effect (the artist left this to us): the image drifts and scales very
slowly and continuously, a few percent over tens of seconds. No motion at
all when the visitor has `prefers-reduced-motion` set. The background never
moves the layout and never sits behind body text.

### Commission page (`/`)

Top to bottom, following `mockup-commissions.png`:

1. **Hero.** The commission sheet artwork, centred on the background band,
   never cropped. Clicking it opens it full-size in a lightbox.
2. **Commission info.** Heading "Commission info", red subheading
   "Instructions", then the instructions text as four paragraphs. Left of
   the text: the cutting-board crop of the sheet. Right: the menu crop. On
   narrow screens the two images stack above and below the text.
3. **Ready to order?** (`id="order"`, the target of Contact and the pill.)
   - "Request a piece directly on my Ko-fi" with a Ko-fi icon link.
   - "Or"
   - "contact me through Instagram DM" with an Instagram icon link.
   - A mail icon and "Business inquiries: saj737.pixel@gmail.com" as a
     `mailto:` link. (The mockup shows a leading `@`; treated as a typo.)
   - The fork-and-knife artwork at the right edge, hidden on narrow screens.
   - Icons are drawn in red `#D64646`. The mockup's hand-sketched icons are
     placeholders marking where the links go; clean icons are used unless
     the artist supplies their own.

Instructions text (default):

> Please provide clear reference images or a detailed description of the
> character you'd like me to illustrate!
>
> Let me know if you have a specific pose, facial expression or overall
> mood in mind. Feel free to include example images of said things.
>
> If you decide to add a complex background, please describe the setting or
> environment you'd like. Include any visual references or specific
> elements you'd like to be added.
>
> Don't worry if you don't have everything figured out! I'm happy to
> discuss your ideas and help with working out the details <3

Links come from `siteConfig.socials` (Instagram `saj_737`, Ko-fi `saj737`)
as defaults.

### Editable content

The existing `home_content` mechanism is kept (one record per slot,
defaults in code, PocketBase overrides, defaults shown if PocketBase is
unreachable). The slot list is replaced:

| Slot | Fields | Default |
|------|--------|---------|
| `hero` | image | the commission sheet |
| `info` | title, text | "Commission info" |
| `instructions` | title, text (multi-paragraph), | "Instructions" + the text above |
| `info_left` | image | cutting-board crop |
| `info_right` | image | menu crop |
| `order` | title | "Ready to order?" |
| `order_kofi` | text, cta (the URL) | "Request a piece directly on my Ko-fi" |
| `order_instagram` | text, cta (the URL) | "contact me through Instagram DM" |
| `order_email` | text, cta (the address) | "Business inquiries:" + the address |
| `background` | image | the background image |

The live `home_content` collection holds the twelve old slots with texts
and no uploaded images (checked 2026-12-02). The reused `hero` key is
safe: the new `hero` slot reads only `image`, which is empty there.

`/admin/frontpage` edits these slots; its heading becomes "Edit commission
page". Old slot records in PocketBase (`offer`, `style`, `terms`, ...) are
ignored by the site and can be deleted by hand. Records for the new slots
are created on first save if they do not exist. A blank line in a text
field starts a new paragraph.

Default images live in `/static`. The old home page images that nothing
uses any more (`city_streets.webp`, `comm_ref.png`, `comm_sheet.gif`,
`comm_sheet*.mp4`, `additional_info.webp`) are removed; `meta.webp` stays
for link previews until the artist supplies a new one.

### Portfolio (`/portfolio`)

Same behaviour as today's gallery: masonry grid, grouped works shown as one
tile with a count, lightbox with keyboard and swipe navigation, infinite
scroll. Changes:

- Restyled for the light theme: images sit directly on the background with
  a soft shadow, as in the mockup. No page heading or "showing x of y"
  line.
- **Filter dropdown.** A hamburger button at the top right of the page
  opens a dark `#23160E` box listing:

  ```
  Illustrations
    2027
  ▸ 2026
  Game assets
    2027
    2026
  ```

  - Clicking a year shows only works of that category and year; the chosen
    row gets the `▸` marker.
  - Clicking a category name shows all years of that category.
  - Years are listed newest first and only where at least one enabled work
    exists, so a new year appears once something is tagged with it.
  - The selection is kept in the URL (`/portfolio?category=illustrations&year=2026`)
    so it can be linked and survives reload.
  - Default on arrival: Illustrations, newest year that has works. (Our
    call: the mockup shows a year selected, and mixing game assets with
    illustrations in one grid is what the split is meant to avoid.)
  - The box stays open after a choice on desktop (as drawn) and closes on
    choice on narrow screens, where it overlays the grid.
- Filtering and sorting happen in the PocketBase query, so infinite scroll
  works within a filter. Within a year, newest first.
- Every work in a group shares one category and year (our call). Admin
  enforces it: saving category or year on a grouped work writes the same
  values to the rest of its group, and bulk upload's "group all" applies
  one category and year to the group. This keeps counts and the lightbox
  correct under server-side filtering.
- All works are shown, as today. The live `works` collection has no
  `enabled` field (checked 2026-12-02: a filter on it is rejected), so the
  public query must not filter on it. The bulk upload's unused
  `enabled` write is removed.
- Debug `console.log` calls are removed.

**Data.** Two new fields on the `works` collection, added by Niko in the
PocketBase admin UI:

- `category`: select, single, values `illustrations`, `game_assets`.
- `year`: number, whole.

Untagged works must not disappear: a work with no category counts as
`illustrations`, and a work with no year counts as the year of its
`created` date. This is done with a "Tag untagged works" button on
`/admin/works` that writes those fallback values into every untagged work
(and gives each group one shared category and year); Niko presses it once
after adding the fields. The public query then filters on the real fields.

The code must not depend on deploy order. If the fields do not exist yet
(PocketBase rejects the filtered query) or no work is tagged, Portfolio
shows all works unfiltered, newest first, and hides the dropdown button.

State of the live data on 2026-12-02: 18 works, 5 of them in groups, none
with category or year. There is one PocketBase instance
(`https://pocket.junttila.dev`); development reads live data. The builder
has no admin login, so admin screens and the tagging button are verified
by Niko, and the builder verifies everything public.

### About (`/about`)

Heading "About" and a single line saying more is coming soon, in the site
style with the background treatment. Text is hardcoded; making it editable
is future work when the artist has content.

### Admin

- `/admin/works/create` (bulk upload) and `/admin/works/[id]` (edit): add
  Category (select) and Year (number) to each item. Bulk upload defaults to
  Illustrations and the current year, with a control to set both for all
  selected files at once.
- `/admin/works` list: show each work's category and year.
- `/admin` dashboard: "Edit Frontpage" becomes "Edit commission page"; the
  "New Work" card's broken link (`/admin/works/new`) points to
  `/admin/works/create`.
- Somewhere in admin there is still a way to flip `commissions_open` as
  today; it is not moved.

### Cleanup

- Storybook's example stories and assets under `src/stories` are left
  alone; they are unrelated to this work.
- `inspect_commission.js` is left alone.

## Assets needed from the artist

The copies we have are downscaled chat images. Before launch we need the
originals of:

1. Commission sheet (hero), full size.
2. The two crops used beside the instructions (cutting board with its
   irregular transparent edge; menu). If not supplied, they are cut from
   the full-size sheet as plain rectangles.
3. Background image, full size.
4. Camera logo, original pixel-art size or a clean upscale.
5. Fork-and-knife artwork with transparent background. Not supplied yet;
   the section ships without it until it arrives.

The site is built and reviewed with the downscaled copies and the originals
are dropped in when they arrive.

## Left to the builder

- Exact sizes, spacing and breakpoints, matched by eye to the mockups.
- How the dripping fade is produced (mask image, gradient stack, SVG).
- The exact drift animation values.
- Component breakdown (for example whether the lightbox is shared between
  the hero and the Portfolio).
- How redirects are implemented within SvelteKit on Vercel.
- The mechanism for the untagged-works fallback, within the rule above.
- Final fallback font choice.

## How we know it is done

- `npm run check` and `npm run build` pass.
- `/` and `/portfolio` at desktop width look like the two mockups side by
  side; both are usable at phone width.
- Each old URL lands on its new target.
- The filter shows the right works for each category/year, survives
  reload, and infinite scroll continues within a filter.
- Changing an image or text in `/admin/frontpage` shows on `/` after a
  reload; with PocketBase unreachable, `/` still renders the defaults.
- Toggling `commissions_open` flips the pill.
- With reduced motion set, nothing moves.
