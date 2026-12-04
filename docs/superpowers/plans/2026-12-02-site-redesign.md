# SAJ Site Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the public site to the artist's mockups: the commission page becomes the landing page, Gallery becomes a filterable Portfolio, one fixed palette and serif font, no dark mode.

**Architecture:** Keep SvelteKit + Tailwind + Skeleton. Swap the Skeleton theme for one built from the four palette colours, rewrite the shared layout and the public pages, and keep the `home_content` defaults-plus-override mechanism with a new slot list. Portfolio filtering is pure logic in `src/lib/portfolio.ts` (unit tested) feeding a PocketBase filter string; pages stay client-fetched as today.

**Tech Stack:** SvelteKit 2, Svelte 5 runes, Tailwind 4, Skeleton 4, PocketBase JS 0.26, `@lucide/svelte`, Vitest (added), `@fontsource/libre-caslon-text` (added), adapter-vercel.

**Spec:** `docs/superpowers/specs/2026-12-02-site-redesign-design.md` (read it first; mockups are in `docs/superpowers/specs/2026-12-02-site-redesign-assets/`).

## Global Constraints

- Palette, exactly: green `#9EBDB8`, dark `#23160E`, red `#D64646`, light `#F3F3F3`.
- Font stack everywhere: `'Calisto MT', 'Libre Caslon Text', Georgia, serif`.
- `Calisto-MT_9070.ttf` is never committed, imported or served. It goes in `.gitignore`.
- No dark mode: no `data-mode`, no `dark:` classes in public pages, no `localStorage` mode.
- No text over the hero artwork; the hero is never cropped.
- All motion is disabled under `prefers-reduced-motion: reduce`.
- The public `works` query never filters on `enabled` (the field does not exist).
- Do not touch the `commissions` collection, `/admin/commissions/**`, `src/stories/**` or `inspect_commission.js`.
- There is one live PocketBase (`https://pocket.junttila.dev`). Never write to it from scripts or tests. Reads of public collections are fine. Admin flows are verified by Niko, not by the implementer.
- Svelte 5 runes only (`$state`, `$derived`, `$effect`, `$props`); tabs for indentation; run `npm run format` before each commit.
- Commit after each task on branch `new-changes`. End commit messages with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. **`category`/`year` fields missing or no work tagged** → Portfolio shows every work unfiltered and hides the dropdown button. (Task 5 tests `buildMenu([])`; Task 6 handles a rejected query.)
2. **Hand-edited or stale URL** (`?category=mecha&year=abc`, or a year with no works) → falls back to the default selection, never an empty grid. (Task 5 test.)
3. **PocketBase unreachable** → `/` renders all defaults including images and links. (Task 3 test on `mergeHomeContent([])`.)
4. **Old `home_content` records** (`offer`, `style`, old `hero` with a title) → ignored, no crash, no stray text. (Task 3 test.)
5. **Instructions text saved with Windows line endings or extra blank lines** → still splits into clean paragraphs. (Task 3 test on `splitParagraphs`.)

## File Map

| File | Responsibility |
|------|----------------|
| `src/routes/theme.css` | Skeleton theme from the palette (rewritten) |
| `src/routes/layout.css` | Imports, font faces, global keyframes (trimmed) |
| `src/app.html` | Drops `data-mode` |
| `src/routes/+layout.svelte` | Header, nav, open/closed pill, footer (rewritten) |
| `src/lib/components/PageBackground.svelte` | The blurred background, `band` and `fade` variants |
| `src/lib/components/Lightbox.svelte` | Single-image lightbox used by the hero |
| `src/lib/homeContent.ts` | Slot list, defaults, merge, paragraph split (rewritten) |
| `src/routes/+page.svelte`, `+page.ts` | Commission landing page |
| `src/routes/about/+page.svelte` | Placeholder |
| `src/routes/{commissions,commissions/[id],gallery,contact}/+page.server.ts` | 308 redirects |
| `src/lib/portfolio.ts` | Categories, menu, selection, filter string, grouping, tagging plan |
| `src/routes/portfolio/+page.svelte` | Grid, lightbox, infinite scroll, filter dropdown |
| `src/routes/admin/**` | Category/year fields, tagging button, frontpage slots |
| `static/` | New default images; old home images removed |

---

### Task 1: Theme, font, dark mode removal, test tooling

**Files:**
- Modify: `package.json`, `vite.config.ts`, `.gitignore`, `src/app.html`, `src/routes/layout.css`
- Rewrite: `src/routes/theme.css`
- Delete: `static/PixelOperator8.ttf`

**Interfaces:**
- Produces: Skeleton colour scales `primary` (red, 500 = `#D64646`), `secondary` (green, 500 = `#9EBDB8`), `surface` (50 = `#F3F3F3` … 950 = `#23160E`), `success` = green scale, `error` = red scale. CSS variables `--saj-green`, `--saj-dark`, `--saj-red`, `--saj-light` on `:root`. `npm test` runs Vitest.

- [ ] **Step 1:** `npm install -D vitest && npm install @fontsource/libre-caslon-text`. Add script `"test": "vitest run"` to `package.json`. In `vite.config.ts` add `test: { include: ['src/**/*.test.ts'] }` (import `defineConfig` from `vitest/config`).
- [ ] **Step 2:** Add `Calisto-MT_9070.ttf` and `*.ttf` under the repo root (`/*.ttf`) to `.gitignore`. Run `git status --short` and confirm the font file is no longer listed.
- [ ] **Step 3:** Rewrite `theme.css`: keep the `[data-theme='theme']` selector and every variable name Skeleton expects (use the current file as the list of names), with values from the Interfaces block. Base and heading font family = the Global Constraints stack; `--base-font-weight: normal`; `--base-letter-spacing: 0`; `--base-font-size: 18px`; body background `#F3F3F3`, base font colour `#23160E`; anchor colour `#D64646`. Set the `*-dark` variants to the same values as the light ones. Tertiary and warning scales may reuse the red and green scales. Remove the Pixel Operator `@font-face`.
- [ ] **Step 4:** In `layout.css`: import `@fontsource/libre-caslon-text/400.css` and `/700.css`; delete the `@custom-variant dark` line and the `ken-burns`/`slide-*`/`animation-delay-*` rules; keep the view-transition rules. In `app.html` remove `data-mode="dark"`.
- [ ] **Step 5:** `rm static/PixelOperator8.ttf`. Run `grep -rn "Pixel Operator\|PixelOperator" src static` → no output.
- [ ] **Step 6:** Run `npm run check && npm run build`. Expected: both pass (pre-existing warnings are fine; no new errors). Run `npm test` → "No test files found" exit is acceptable at this point (use `vitest run --passWithNoTests` in the script if it exits non-zero).
- [ ] **Step 7:** Commit: `feat: palette theme and serif font, remove dark mode`.

---

### Task 2: Shared layout, header pill, footer, background component

**Files:**
- Rewrite: `src/routes/+layout.svelte`
- Create: `src/lib/components/PageBackground.svelte`
- Create: `static/saj/logo.png` (copy of `docs/superpowers/specs/2026-12-02-site-redesign-assets/logo-camera-1000.png`), `static/saj/background.png` (copy of `background-1024.png`)
- Delete: `static/logo.webp`

**Interfaces:**
- Produces: `<PageBackground variant="band" | "fade" src={string} />`. `band`: fills its parent (parent is `position: relative`), soft blend into `#F3F3F3` over its bottom ~15%. `fade`: absolutely positioned at the top of its parent, height `min(70vh, 720px)`, fading out downward with an uneven dripping edge, `pointer-events: none`, `z-index` below content. Default `src` = `/saj/background.png`.
- Produces: element id `order` is the anchor target used by Contact and the pill (defined in Task 3).

- [ ] **Step 1:** Copy the two images into `static/saj/`. Delete `static/logo.webp`.
- [ ] **Step 2:** Write `PageBackground.svelte`. The image is a CSS background (`cover`, centred) on an inner layer scaled slightly above 1 so drift never shows edges. Animation `saj-drift`: translate within ±2% and scale 1.04→1.10, 40s, `ease-in-out`, `infinite alternate`. For `fade`, combine a vertical gradient mask with a repeating set of vertical soft columns of differing lengths (CSS `mask-image` with several gradients) so the bottom edge drips like `mockup-portfolio.png`. Wrap the animation in `@media (prefers-reduced-motion: no-preference)`.
- [ ] **Step 3:** Rewrite `+layout.svelte`. Keep from the current file unchanged: the `<svelte:head>` block, the PocketBase auth subscription, the `settings` fetch + realtime subscription for `commissions_open`, `handleLogout`, the `onNavigate` view transition, the footer's Instagram/Ko-fi/credit links. Remove: theme toggle, `isDark`, the `console.log`, all `dark:` classes. Favicon: `/saj/logo.png`.
  - Header: sticky, background `#23160E`, text `#F3F3F3`. Left: logo in a `#F3F3F3` circle (`image-rendering: pixelated`) + "SAJ", linking to `/`. Right, in this order: `Commissions` → `/`, `Portfolio` → `/portfolio`, `Contact` → `/#order`, `About` → `/about`, then the pill, then admin links when `isLoggedIn`.
  - Active link: red `#D64646` when `page.url.pathname` (from `$app/state`) equals the link's path (`/portfolio` also matches sub-paths). `Contact` is never active.
  - Pill: `<a href="/#order">` with a dot + text "Commissions open" (dot `#9EBDB8`) or "Commissions closed" (dot `#D64646`); light text on a slightly lighter dark background.
  - Mobile (`< md`): logo, "SAJ", short pill ("OPEN"/"CLOSED") left; hamburger right toggling a vertical list of the four links plus admin links.
  - Footer: background `#23160E`, light text at reduced opacity, existing icons and credit.
  - `<main>` wraps `{@render children()}` with `position: relative`.
- [ ] **Step 4:** Run `npm run check && npm run build` → pass. Run `npm run dev`, open `/` at 1280px and 390px wide: header matches the top of `mockup-commissions.png`; hamburger opens and closes; no theme toggle; pill shows a state.
- [ ] **Step 5:** Commit: `feat: new header, footer and background component`.

---

### Task 3: Content slots and the commission landing page

**Files:**
- Rewrite: `src/lib/homeContent.ts`, `src/routes/+page.svelte`
- Create: `src/lib/homeContent.test.ts`, `src/lib/components/Lightbox.svelte`
- Create: `static/saj/comm-sheet.png` (copy of `hero-comm-sheet-1024.png`), `static/saj/info-left.png`, `static/saj/info-right.png`
- Keep: `src/routes/+page.ts` (unchanged)
- Delete: `static/city_streets.webp`, `static/comm_ref.png`, `static/comm_sheet.gif`, `static/comm_sheet.mp4`, `static/comm_sheet_old.mp4`, `static/additional_info.webp`

**Interfaces:**
- Consumes: `PageBackground` (Task 2); `siteConfig.socials` from `$lib/config`.
- Produces from `homeContent.ts` (names kept so `/admin/frontpage` keeps compiling): `HOME_COLLECTION`, `SlotField`, `SlotContent`, `SlotDefinition`, `HOME_SLOTS`, `HOME_DEFAULTS`, `mergeHomeContent(records: RecordModel[]): Record<string, SlotContent>`, `setupHomeCollection()`, and new `splitParagraphs(text: string): string[]`. `splitBadges` is removed.
- Produces: `<Lightbox src={string | null} onclose={() => void} />` (click or Escape closes; locks body scroll while open).

Slots, in this order (key → fields → defaults):

| key | fields | defaults |
|-----|--------|----------|
| `hero` | image | image `/saj/comm-sheet.png` |
| `info` | title | title `Commission info` |
| `instructions` | title, text (textarea) | title `Instructions`; text = the four paragraphs from the spec, verbatim, separated by blank lines |
| `info_left` | image | `/saj/info-left.png` |
| `info_right` | image | `/saj/info-right.png` |
| `order` | title | `Ready to order?` |
| `order_kofi` | text, cta | text `Request a piece directly on my Ko-fi`; cta `siteConfig.socials.kofi` |
| `order_instagram` | text, cta | text `contact me through Instagram DM`; cta `siteConfig.socials.instagram` |
| `order_email` | text, cta | text `Business inquiries:`; cta `saj737.pixel@gmail.com` |
| `background` | image | `/saj/background.png` |

- [ ] **Step 1: Write the failing tests** in `src/lib/homeContent.test.ts` (mock `$lib/pocketbase` with `vi.mock` so `pb.files.getURL` returns `'URL:' + filename`):

```ts
test('defaults render with no records', () => {
	const c = mergeHomeContent([]);
	expect(c.hero.image).toBe('/saj/comm-sheet.png');
	expect(c.order.title).toBe('Ready to order?');
	expect(c.order_email.cta).toBe('saj737.pixel@gmail.com');
	expect(c.instructions.text).toContain("help with working out the details <3");
});
test('records override only non-empty fields', () => {
	const c = mergeHomeContent([
		{ slot: 'instructions', title: '', text: 'New text', cta: '', image: '' },
		{ slot: 'hero', title: 'Art Commissions', text: '', cta: '', image: 'x.png' }
	] as any);
	expect(c.instructions.title).toBe('Instructions');
	expect(c.instructions.text).toBe('New text');
	expect(c.hero.image).toBe('URL:x.png');
});
test('old slot records are ignored', () => {
	const c = mergeHomeContent([{ slot: 'offer', title: 'What I Offer' }] as any);
	expect(c.offer).toBeUndefined();
	expect(Object.keys(c)).toHaveLength(10);
});
test('splitParagraphs handles CRLF and extra blank lines', () => {
	expect(splitParagraphs('a\r\n\r\n\r\nb\n\n  \nc\n')).toEqual(['a', 'b', 'c']);
	expect(splitParagraphs('one\nstill one')).toEqual(['one\nstill one']);
	expect(splitParagraphs('')).toEqual([]);
});
```

- [ ] **Step 2:** Run `npm test` → FAIL (`splitParagraphs` not exported, hero default differs).
- [ ] **Step 3:** Rewrite `homeContent.ts` per the slot table. `setupHomeCollection` keeps its collection definition and seeds the new slots. Update the header comment.
- [ ] **Step 4:** Run `npm test` → PASS.
- [ ] **Step 5:** Create the two crops from `static/saj/comm-sheet.png` with ImageMagick (`magick`): `info-left.png` = the cutting-board region (roughly x 235–545 of 1024, full height); `info-right.png` = the menu region (roughly x 580–960, full height). Open both and adjust the crop boxes until they match the two side images in `mockup-commissions.png`. Delete the six old static files and run `grep -rn "city_streets\|comm_ref\|comm_sheet\|additional_info" src` → no output after Step 6.
- [ ] **Step 6:** Write `Lightbox.svelte` and rewrite `+page.svelte` following `mockup-commissions.png` and the spec's "Commission page" section:
  - Section 1: `position: relative` wrapper with `<PageBackground variant="band" src={content.background.image} />` and the hero image centred inside with padding, `max-width` ~1100px, `width: 100%`, `height: auto`; button that opens `Lightbox`.
  - Section 2: three columns on `md+` (left image, text, right image); on small screens order is left image, text, right image stacked. `<h1>` = `content.info.title`; `<h2>` in red = `content.instructions.title`; one `<p>` per `splitParagraphs(content.instructions.text)` with `white-space: pre-line`.
  - Section 3: `<section id="order">`. `<h2>` = `content.order.title`. Ko-fi line + icon link (lucide `Coffee`), "Or", Instagram line + icon link (lucide `Instagram`), then lucide `Mail` + `content.order_email.text` + `<a href="mailto:{cta}">{cta}</a>`. Icons red `#D64646`, ~48px, external links `target="_blank" rel="noopener noreferrer"`. Add `scroll-margin-top` equal to the header height. Leave an empty right-hand column on `lg+` where the fork-and-knife art will go (no image yet; comment naming `static/saj/cutlery.png` as the future file).
- [ ] **Step 7:** Run `npm run check && npm run build && npm test` → pass. In `npm run dev`: `/` at 1280px matches the mockup's structure; at 390px everything stacks with no horizontal scroll; clicking Contact scrolls to "Ready to order?" with the heading visible below the header; clicking the hero opens and closes the lightbox.
- [ ] **Step 8:** Commit: `feat: commission page as landing page with editable slots`.

---

### Task 4: Redirects, About page, removal of old public routes

**Files:**
- Delete: `src/routes/commissions/+page.svelte`, `src/routes/commissions/[id]/+page.svelte`, `src/routes/contact/+page.svelte`
- Create: `src/routes/commissions/+page.server.ts`, `src/routes/commissions/[id]/+page.server.ts`, `src/routes/contact/+page.server.ts`, `src/routes/gallery/+page.server.ts`, `src/routes/about/+page.svelte`
- Move: `src/routes/gallery/+page.svelte` → `src/routes/portfolio/+page.svelte` (content unchanged in this task; `git mv`)

**Interfaces:**
- Consumes: `PageBackground` (Task 2).
- Produces: route `/portfolio` exists (rewritten in Task 6).

- [ ] **Step 1:** Each `+page.server.ts` exports `load` that throws `redirect(308, target)`: `/commissions` → `/`, `/commissions/[id]` → `/`, `/gallery` → `/portfolio`, `/contact` → `/#order`.
- [ ] **Step 2:** `about/+page.svelte`: `<PageBackground variant="fade" />`, heading `About`, one line: `More about me and my work is coming soon.` Centred, min-height so the footer sits at the bottom.
- [ ] **Step 3:** Verify with `npm run build && npm run preview`, then:

```bash
for p in commissions commissions/abc gallery contact; do curl -s -o /dev/null -w "$p %{http_code} %{redirect_url}\n" http://localhost:4173/$p; done
```

Expected: four lines with `308` and targets ending `/`, `/`, `/portfolio`, `/#order`. `curl -s -o /dev/null -w "%{http_code}" http://localhost:4173/about` → `200`.
- [ ] **Step 4:** `grep -rn 'href="/gallery\|href="/commissions"\|href="/contact"' src/routes --include='*.svelte' | grep -v admin` → no output (fix any stragglers, e.g. in `+error.svelte`).
- [ ] **Step 5:** Commit: `feat: redirects for old urls, about placeholder`.

---

### Task 5: Portfolio logic

**Files:**
- Create: `src/lib/portfolio.ts`, `src/lib/portfolio.test.ts`

**Interfaces:**
- Produces:

```ts
export type Category = 'illustrations' | 'game_assets';
export const CATEGORIES: { key: Category; label: string }[]; // Illustrations, Game assets — in this order
export interface TagRow { id: string; category?: string; year?: number; group_id?: string; created: string }
export interface MenuSection { category: Category; label: string; years: number[] } // years newest first
export interface Selection { category: Category; year: number | null } // null = all years
export interface WorkGroup<T> { id: string; items: T[] }

export function buildMenu(rows: TagRow[]): MenuSection[];
export function parseSelection(params: URLSearchParams, menu: MenuSection[]): Selection | null;
export function selectionQuery(sel: Selection): string;   // "category=illustrations&year=2026" / "category=illustrations"
export function selectionFilter(sel: Selection): string;  // PocketBase filter
export function groupWorks<T extends { id: string; group_id?: string }>(works: T[]): WorkGroup<T>[];
export function fallbackTags(row: TagRow): { category: Category; year: number };
export function planTagging(rows: TagRow[]): { id: string; category: Category; year: number }[];
```

Rules the tests pin:
- `buildMenu` counts only rows whose `category` is a known key **and** whose `year` is a positive integer. Sections with no years are omitted. `[]` when nothing is tagged.
- `parseSelection`: `null` when `menu` is empty. Unknown/missing category → first section in menu. `year` missing → all years **only if** `category` was given explicitly and valid; with no params at all → first section, its newest year. A year not in that section's `years`, or non-numeric → that section's newest year.
- `selectionFilter`: `category = "illustrations" && year = 2026`, or `category = "illustrations"` when year is null.
- `groupWorks`: the grouping logic currently in `gallery/+page.svelte` lines 11–29, order preserved.
- `fallbackTags`: valid existing values are kept; otherwise `illustrations` and the UTC year of `created` (PocketBase format `2025-11-27 18:53:27.920Z`).
- `planTagging`: returns updates only for rows that would change. Ungrouped row → its `fallbackTags`. Grouped rows → all members get the tags of the member with the earliest `created` (its `fallbackTags`), so a group always ends up uniform.

- [ ] **Step 1: Write the failing tests** in `portfolio.test.ts`:

```ts
const r = (id: string, category?: string, year?: number, group_id = '', created = '2025-11-27 18:53:27.920Z') =>
	({ id, category, year, group_id, created });

test('buildMenu: newest year first, untagged ignored, empty sections omitted', () => {
	const menu = buildMenu([r('a', 'illustrations', 2026), r('b', 'illustrations', 2027), r('c', 'illustrations', 2026), r('d'), r('e', 'mecha', 2026), r('f', 'game_assets', 0)]);
	expect(menu).toEqual([{ category: 'illustrations', label: 'Illustrations', years: [2027, 2026] }]);
	expect(buildMenu([])).toEqual([]);
	expect(buildMenu([r('d')])).toEqual([]);
});

const menu = [
	{ category: 'illustrations', label: 'Illustrations', years: [2027, 2026] },
	{ category: 'game_assets', label: 'Game assets', years: [2026] }
] as const;
const sel = (q: string) => parseSelection(new URLSearchParams(q), menu as any);

test('parseSelection defaults and bad input', () => {
	expect(parseSelection(new URLSearchParams(''), [])).toBeNull();
	expect(sel('')).toEqual({ category: 'illustrations', year: 2027 });
	expect(sel('category=game_assets')).toEqual({ category: 'game_assets', year: null });
	expect(sel('category=game_assets&year=2026')).toEqual({ category: 'game_assets', year: 2026 });
	expect(sel('category=mecha&year=abc')).toEqual({ category: 'illustrations', year: 2027 });
	expect(sel('category=game_assets&year=2027')).toEqual({ category: 'game_assets', year: 2026 });
	expect(sel('year=2026')).toEqual({ category: 'illustrations', year: 2026 });
});

test('selectionFilter and selectionQuery', () => {
	expect(selectionFilter({ category: 'illustrations', year: 2026 })).toBe('category = "illustrations" && year = 2026');
	expect(selectionFilter({ category: 'game_assets', year: null })).toBe('category = "game_assets"');
	expect(selectionQuery({ category: 'illustrations', year: 2026 })).toBe('category=illustrations&year=2026');
	expect(selectionQuery({ category: 'game_assets', year: null })).toBe('category=game_assets');
});

test('groupWorks keeps order and merges by group_id', () => {
	const g = groupWorks([r('a', undefined, undefined, 'g1'), r('b'), r('c', undefined, undefined, 'g1')]);
	expect(g.map((x) => [x.id, x.items.map((i) => i.id)])).toEqual([['g1', ['a', 'c']], ['b', ['b']]]);
});

test('fallbackTags', () => {
	expect(fallbackTags(r('a'))).toEqual({ category: 'illustrations', year: 2025 });
	expect(fallbackTags(r('a', 'game_assets', 2024))).toEqual({ category: 'game_assets', year: 2024 });
	expect(fallbackTags(r('a', 'mecha', 0, '', '2026-01-01 00:10:00.000Z'))).toEqual({ category: 'illustrations', year: 2026 });
});

test('planTagging: only changes, groups made uniform from earliest member', () => {
	const plan = planTagging([
		r('done', 'illustrations', 2025),
		r('solo'),
		r('g-new', undefined, undefined, 'g1', '2026-02-01 00:00:00.000Z'),
		r('g-old', 'game_assets', 2025, 'g1', '2025-12-01 00:00:00.000Z')
	]);
	expect(plan).toEqual([
		{ id: 'solo', category: 'illustrations', year: 2025 },
		{ id: 'g-new', category: 'game_assets', year: 2025 }
	]);
});
```

- [ ] **Step 2:** Run `npm test` → FAIL (module not found).
- [ ] **Step 3:** Implement `src/lib/portfolio.ts` to the signatures and rules above. No imports from `$lib/pocketbase` (pure module).
- [ ] **Step 4:** Run `npm test` → PASS. `npm run check` → pass.
- [ ] **Step 5:** Commit: `feat: portfolio filter and tagging logic`.

---

### Task 6: Portfolio page

**Files:**
- Rewrite: `src/routes/portfolio/+page.svelte`

**Interfaces:**
- Consumes: everything exported by `src/lib/portfolio.ts` (Task 5); `PageBackground` (Task 2).

- [ ] **Step 1:** Data flow:
  - On mount: `pb.collection('works').getFullList({ fields: 'id,category,year,group_id,created', requestKey: null })` → `menu = buildMenu(rows)`. On error → `menu = []`.
  - `selection = $derived(parseSelection(page.url.searchParams, menu))` (`page` from `$app/state`).
  - Works query: `getList(page, 20, { sort: '-created', ...(selection ? { filter: selectionFilter(selection) } : {}) })`. When `selection` changes, reset to page 1 and clear the list. If a filtered query throws, set `menu = []` (which makes `selection` null and reloads unfiltered).
  - Choosing a menu row: `goto('/portfolio?' + selectionQuery(sel), { noScroll: true, keepFocus: true })`.
  - Keep from the old page: `groupWorks` (now imported), infinite-scroll `IntersectionObserver`, the grouped lightbox with keyboard and swipe navigation. Delete every `console.log`.
- [ ] **Step 2:** Markup and style per `mockup-portfolio.png`:
  - `<PageBackground variant="fade" />` behind the top of the grid. No page heading and no "showing x of y".
  - Tiles: no card chrome, image with a soft shadow, masonry columns 1 / 2 / 3 (`sm` / `lg`), group count badge kept but small. Replace `dark:` and `variant-*` classes with palette colours.
  - Filter: a hamburger button (three dark bars) at the top right of the page content, rendered only when `menu.length > 0`, `aria-expanded`, `aria-controls`. It toggles a box with background `#23160E`, text `#F3F3F3`: for each section the label as a button (selects `{category, year: null}`), then its years as buttons. The selected row is prefixed with `▸` and has `aria-current="true"`. On `lg+` the box sits in a right-hand column beside the grid, starts open and stays open after a choice; below `lg` it starts closed, overlays the grid under the button and closes after a choice. Escape closes it.
  - Lightbox: backdrop `#23160E` at high opacity, light text, red active dot.
  - Empty state (no works at all): `No works yet.`
- [ ] **Step 3:** `npm run check && npm run build && npm test` → pass.
- [ ] **Step 4:** Verify in `npm run dev` against live data (no fields yet → unfiltered mode): `/portfolio` shows all 18 works newest first, no hamburger, infinite scroll and lightbox (arrows, Escape, swipe in device emulation) work, `/portfolio?category=mecha&year=abc` shows the same grid with no console errors.
- [ ] **Step 5:** Verify the filtered mode without touching live data: temporarily stub the mount query in the browser by editing the file locally to use `rows = [{id:'1',category:'illustrations',year:2026,created:''},{id:'2',category:'game_assets',year:2027,created:''}]`, confirm the box renders both sections, the `▸` marker and URL update on click, back/forward restores the selection, and the failing filtered query (fields missing on the server) drops back to the unfiltered grid without an error on screen. Revert the stub; `git diff --stat` shows only intended changes.
- [ ] **Step 6:** Commit: `feat: portfolio page with category and year filter`.

---

### Task 7: Admin changes

**Files:**
- Modify: `src/routes/admin/works/create/+page.svelte`, `src/routes/admin/works/[id]/+page.svelte`, `src/routes/admin/works/+page.svelte`, `src/routes/admin/+page.svelte`, `src/routes/admin/frontpage/+page.svelte`

**Interfaces:**
- Consumes: `CATEGORIES`, `planTagging`, `TagRow` from `$lib/portfolio` (Task 5); `HOME_SLOTS`, `HOME_DEFAULTS` from `$lib/homeContent` (Task 3).

- [ ] **Step 1: Bulk upload** (`works/create`): each item gets `category: Category` (default `'illustrations'`) and `year: number` (default current year), shown as a select from `CATEGORIES` and a number input. Add "Set for all" controls (one category select, one year input, one button) above the list. `groupAll()` also copies the first item's category and year to every item. `uploadAll` appends `category` and `year`; remove the `enabled` append.
- [ ] **Step 2: Edit** (`works/[id]`): add the same two inputs, loaded from the record. On save, if the record has a `group_id`, after updating it also update every other work with the same `group_id` to the same `category` and `year` (`getFullList({ filter: 'group_id = "…"' })` then `update` each, `requestKey: null`). Show a note under the inputs when grouped: `Applies to all N works in this group.`
- [ ] **Step 3: List** (`works`): show each work's category label and year (or `untagged` in red). Add a button `Tag untagged works`: loads `getFullList({ fields: 'id,category,year,group_id,created' })`, computes `planTagging(rows)`, confirms with `Tag N works as Illustrations / created year?` (no-op message `Nothing to tag.` when N is 0), runs the updates sequentially, then reloads the list. On any failure show `Tagging failed — do the category and year fields exist on the works collection?`.
- [ ] **Step 4: Dashboard** (`admin/+page.svelte`): card title `Edit commission page`, text `Change the landing page images, texts and links.`; change `/admin/works/new` to `/admin/works/create`.
- [ ] **Step 5: Frontpage editor** (`admin/frontpage`): heading `Edit commission page`. It already renders from `HOME_SLOTS`; make sure (a) saving a slot with no existing record creates it (`create({ slot: key, … })`) instead of failing, (b) the `cta` field's label reads `Link / address`, (c) the `needsSetup` path still works. Read the rest of the file first and change only what these three need.
- [ ] **Step 6:** `npm run check && npm run build && npm test` → pass. Open `/admin/login` in `npm run dev` and confirm it is readable in the light theme (dark text on light, visible inputs and buttons); fix contrast only where something is unreadable. The logged-in admin screens cannot be exercised by the implementer: list them in the final report for Niko to verify.
- [ ] **Step 7:** Commit: `feat: category and year in admin, tagging button, commission page editor`.

---

### Task 8: Final verification and handover notes

**Files:**
- Modify: `README.md` (add a short "After deploy" section)

- [ ] **Step 1:** Add to `README.md`, verbatim steps for Niko:
  1. In PocketBase admin (`https://pocket.junttila.dev/_/`), collection `works`: add field `category` (Select, single, values `illustrations`, `game_assets`) and field `year` (Number, no decimals). Both optional.
  2. Log in at `/admin`, open Manage Works, press `Tag untagged works`.
  3. Fix any work that should be Game assets or another year from its edit page.
  4. Open `/portfolio`: the hamburger and the dropdown box now appear.
  5. Optional: delete the old `home_content` records (`offer*`, `style*`, `sheet*`, `terms`).
  6. Drop the artist's full-size originals over the files in `static/saj/` (same names), and add `cutlery.png` when it arrives.
- [ ] **Step 2:** Run `npm run format && npm run check && npm run build && npm test` → all pass.
- [ ] **Step 3:** Walk the spec's "How we know it is done" list in `npm run preview`, at 1280px and 390px, and with reduced motion emulated in devtools (nothing moves). Compare `/` and `/portfolio` side by side with the two mockups and fix visible mismatches in spacing, sizes and colours.
- [ ] **Step 4:** Run `grep -rn "dark:\|data-mode\|console.log" src/routes src/lib | grep -v "/admin/"` → no output. Run `git status --short` → `Calisto-MT_9070.ttf` not listed.
- [ ] **Step 5:** Commit: `docs: post-deploy steps for portfolio fields`. Report to Niko: what was verified, what he must verify (logged-in admin screens, tagging button, frontpage saves, pill toggle from `/admin/commissions`), and the assets still owed by the artist.
