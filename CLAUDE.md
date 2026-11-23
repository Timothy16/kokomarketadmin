# Koko Market Admin

Internal web app for the Koko Market team: review and approve vendors and their shops,
watch orders and payouts, handle complaints. Built with Nuxt 4 + @nuxtjs/tailwindcss + TypeScript.

This is a **separate project** from the vendor app (Koko Market for Business) but uses the
**same design system**. The vendor app is the reference implementation:
`C:\Users\USER\Desktop\kokovendor` (read its code; do not edit it from this project).

## How the owner works (follow this)
- For each new screen: the owner puts screenshots in `design/<feature>/` (files are often named
  `Background+Shadow (n).png`; work out the order from the content).
- **Review before code.** Summarise what is on each screen, list what is unclear or inconsistent,
  then ask decisions **one question at a time**, each with 2–4 options and a **(Recommended)** one.
  Write code only after the owner answers. "Follow the design" means: copy the screenshot exactly,
  do not add UI it does not show.
- There are usually no phone frames. Design phones yourself (see Layout) and say what you did.
- If you need images (logos, photos, avatars), tell the owner the **file name, size at 2x, format and
  folder** (`public/images/demo/`), then wait for them.
- Commit after each finished feature (the owner asked for git). Never commit `.env`.

## First-time setup (only if the folder has no Nuxt project yet)
1. `npx nuxi@latest init . --packageManager npm`, then add modules:
   `@nuxtjs/tailwindcss` (Tailwind v3), `@nuxt/fonts`, `@nuxt/image`, `@nuxt/eslint`.
2. Copy from the vendor app, unchanged:
   - `tailwind.config.ts` (all design tokens), `app/assets/css/main.css`, `eslint.config.mjs`,
     `tsconfig.json`, the relevant parts of `nuxt.config.ts` (components config with
     `{ path: '~/components/icons', pathPrefix: false }`, fonts, app.head, postcss nesting off,
     eslint stylistic).
   - `app/components/base/*` and `app/components/icons/*`.
   - Composables that are not vendor-specific: `useImageFallback`, `useDialogTransition`,
     `useCountdown`, `usePasswordStrength`; `app/utils/format.ts`.
   - `public/favicon.ico`, `public/images/logo-mark.png`, `public/images/demo/logo-mark-green.png`.
3. `git init -b main`, `.gitignore` with `.env`, first commit.
4. Run `npx nuxi typecheck` and `npm run lint`; both must pass.

If you improve a shared Base component here, tell the owner so the vendor app can get the same change.

## Code standards (senior Nuxt)
- Nuxt 4 `app/` directory. `<script setup lang="ts">` everywhere, typed `defineProps<T>()`.
- Small, reusable, auto-imported components: `Base*` primitives, `Admin*` shell, feature folders
  named so the prefix is not doubled (e.g. `components/vendors/VendorsTable.vue` → `VendorsTable`).
- No business logic in pages; put it in composables (`useXxx`). Sample data lives in composables with
  `// TODO: connect API` until the API exists.
- Accessibility is not optional: real `<label for>`, autocomplete, visible focus, `aria-label` on
  icon-only buttons, sufficient contrast, keyboard navigable, live regions for toasts.
- Mobile-first Tailwind; desktop with `sm:/md:/lg:/xl:`. **Single-column grids need `grid-cols-1`**
  (a bare `grid` lets wide inputs overflow on phones).
- No inline styles, no arbitrary hex, no `!important`. Arbitrary px only when no token exists.
- Images through `<NuxtImg>` (add `densities="x1 x2"`); a plain `<img>` only for `blob:` previews of
  fresh uploads. Use `useImageFallback` so a missing image shows initials or a tile.
- Icons: SVG Vue components in `app/components/icons`, 24 grid, stroke 1.9, round caps/joins, no fills,
  `currentColor`. Sizes: 20 nav, 16–18 buttons, 13–15 inline.
- Run `npx nuxi typecheck` and `npm run lint` before saying a task is done.

## Known pitfalls (already hit in the vendor app)
- **`text-table-head` is broken as a text class**: it is both a font-size token and a near-white
  colour token, and the colour wins. For table headings use
  `text-xs font-bold uppercase tracking-[0.03em] text-faint`.
- **SSR titles:** a layout cannot read a title that the page sets in its setup (server renders the
  layout first → hydration mismatch). Put page titles in `definePageMeta({ adminTitle: ... })` (a string
  or a function using composables) and read `route.meta` in the layout. Declare custom meta in
  `app/types/page-meta.d.ts`. State that the layout shows (e.g. a selected item) must be set in
  route middleware, not page setup.
- **Native `<dialog>`** for modals and drawers (focus trap, Esc). Use `useDialogTransition` so they
  animate open and closed (700ms `ease-out-expo` in, 300ms out), lock page scroll, and stack safely.
  Start heavy children (maps, charts) after the slide finishes.
- Forms inside a page `<form>`: never nest another `<form>` (use a `div role="group"` and handle Enter).
- `BaseSelect` is generic (`T extends string`), so typed unions work with `v-model`.
- Heavy dev server: the machine runs low on memory. Only start `npx nuxi dev` when needed and ask the
  owner before restarting it if it was stopped.

## Design source of truth
- Design system (Figma): https://www.figma.com/design/YOUApWg5w82bb0LdbHMSZY/KOKO-Market--Copy-?node-id=2505-19925
- **Figma access is limited** (Starter/View seat: 20 MCP calls a month). Prefer the owner's PNG
  screenshots; if you use Figma, one `get_design_context` per frame, no extra metadata calls.
- All tokens live in `tailwind.config.ts`. Use token classes (`bg-g-900`, `text-ink`, `rounded-btn`,
  `text-h1`, `shadow-focus`...). If a value is missing, add a token first.
- Verify every screen in a real browser before finishing: screenshot at **1440×1024** and **390×844**,
  compare with the design, check for console errors, hydration warnings and horizontal overflow.
  (Chrome is at `C:/Program Files/Google/Chrome/Application/chrome.exe`; use `puppeteer-core` from a
  scratch folder, not the project.)

## Font
Geist only (400/500/600/700/800) via @nuxt/fonts. Headings use the tight negative tracking built into
the fontSize tokens. `text-overline` must also get `uppercase`.

## Color rules
- `bg-primary` (#54B96D) is for primary buttons ONLY. One primary button per area.
- `g-500` = focus, progress, icons. `g-700` = links and active text.
- **`g-900` = admin sidebar** and auth brand panel. `g-300` = accent on dark. `g-800` = admin cards on dark.
- On the dark sidebar: text `nav-text`, group labels `group-label`, muted `muted-dark`.
- Status = text colour on its tinted bg, always as a pair (`text-success bg-success-bg`). Never a solid
  status colour as a large fill. Extra status pairs: `duplicate` (purple), `row-problem` /
  `row-highlight` row tints, `countdown-alert`.
- Red only for problems, failures and destructive actions.
- `pay-*` colours only for small payment/channel badges, never general UI.
- **Gold tag (`text-gold bg-gold-bg`) only for the owner's "Super admin" tag.**
- No gradients on buttons.

## Components (sizes from the design system)
- Primary button: h-14, `rounded-btn`, `bg-primary`, white text. Secondary: h-14, 1.5px `border-field`.
  Light: `bg-g-50 text-g-700`. Destructive: `bg-danger-solid` white text. Disabled: `bg-disabled`.
- Small button: h-[42px] `rounded-input`. Card actions: h-[38px] `rounded-sm`.
  Row actions: h-[34px] `rounded-row`. Icon button: 38 round.
- Inputs: h 48–54, `rounded-input`, 1px `border-field`, placeholder `text-placeholder`.
  Focus: 1.5px `border-g-500` + `shadow-focus`. Label `text-label text-ink`, 7px above. Field gap 16.
  Filled inputs stay grey `border-field` (green only on focus).
- Status pill: `rounded-badge text-badge`, h 22, px 9 (`BaseTag`).
- **Loading states are skeletons** (owner's decision, Nov 2026), never "Loading…" text or spinners in
  place of content: `BaseSkeleton` (grey `bg-line` pulse, sized with classes) shaped like the real
  rows/cards, plus one sr-only `role="status"` "Loading …". Load API data with `lazy: true` so pages
  open at once and show the skeleton (the first full page load is still server-rendered with data).
  Buttons keep their own `loading` state.
- KPI card: `rounded-card`, padding 18×20, 1px `border-line`, no shadow.
- Order card: `rounded-order`; new order adds `shadow-new-order`.
- Panel: `rounded-panel`, padding 20×22.
- Table: `rounded-card`, head h 46 `bg-table-head`, rows 56–70, amounts right-aligned.
  On phones, tables become one card per row.
- Modal: 560–640 wide, `rounded-modal`, padding 32, `bg-overlay` behind (`BaseModal`; bottom sheet on phones).
- Drawer: 520 wide from the right, `shadow-drawer`, header / body / sticky footer
  (`BaseDrawer`; full-screen sheet on phones).
- **Admin nav item: h 42, `rounded-nav-admin`, active `bg-g-700 text-white`**, inactive `text-nav-text`.

## Layout
- Desktop frames are 1440×1024.
- **Admin sidebar: dark `bg-g-900`, 256 wide (`w-sidebar-admin`).**
- Top bar 76 high (`h-topbar`), white, bottom border, 32 side padding.
- Content padding 28 top / 32 sides on `bg-app`. Card gap 16–20.
- Auth (admin login, set password): **light** layout, not the dark panel (owner's decision, Nov 2026).
  `layouts/auth.vue` = `bg-app bg-auth-glow`; line illustration left (`AuthIllustration`, SVG in
  `public/images/auth/`, hidden below `lg`), white `AuthCard` right (480, `rounded-modal`,
  `shadow-auth-float`). Phones: card only, 16 gutters.
- Status pages: centred 720 column. KPI row: 4–5 equal columns, gap 16.
- Elevation: flat by default (1px `border-line`). Shadows only for floating things.
- Phones (390): the sidebar becomes a slide-in drawer from a menu button in the top bar (admins work
  mostly on desktop; confirm with the owner on the first screen). Tables become cards, KPI cards 2 per
  row, drawers full screen, sticky action bars at the bottom with safe-area padding.

## Copy
Admin copy says **Shop / Shops**, never "vendor" (owner's decision, Nov 2026; code names like `vendors` stay).
Money as "KSh 2,400" (`formatKsh`). Times in Nairobi time (`Africa/Nairobi`). Mark unbuilt features with
the amber "Coming soon" tag (`BaseTag tone="warning"`). Use the owner's wording from the screenshots exactly.

## Domain (from the vendor app, so both apps agree)
- A **vendor business** (brand, owner, country Kenya/Nigeria, what it sells: restaurant / groceries;
  liquor is "Coming soon") has one or more **shops** (one shop = one location: area in Nairobi,
  landmark, map pin, phone, logo and cover, its own menu, hours and payout account).
- Business review: `in-review` → `approved` / `not-approved` / `needs-action` (documents to replace) /
  `suspended`. New shops after approval are reviewed too, then go **Live** when the vendor presses Go live.
- Admin approval of a store (owner's decision, Nov 2026): every document the API's application checklist
  marks `required` must be accepted ("Looks good") before "Approve store" turns on; optional ones can
  still be reviewed. (Replaces the earlier fixed "4 required documents" rule.)
- Documents (all optional at sign-up): Kenya: business registration, KRA PIN, owner ID, food handler
  certificate. Nigeria: CAC, TIN, owner ID, food handler certificate.
- Payouts per shop: KES to M-Pesa or a Kenyan bank, or NGN to a Nigerian bank (no USD); timing
  Instant / Daily / Weekly / Monthly.
- Pricing: vendors set prices; pickup customers pay +5%, delivery +10%; Koko riders deliver and the
  customer pays the delivery fee to Koko.
- Orders must be accepted within 5 minutes.
