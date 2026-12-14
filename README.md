# Studio 1O1 — Booking & Showcase Demo (`@visit.studio1o1`)

A mobile-first Next.js (App Router, JavaScript, Tailwind CSS) demo website for **Studio 1O1** (`@visit.studio1o1`), allowing visitors to explore the studio spaces, check availability on an interactive Day Timeline, and place a simulated booking stored locally in `localStorage`.

> **Demo Notice:** There is no backend, database, authentication, or payment gateway. Confirmed demo bookings persist in your browser's `localStorage` and can be cleared anytime via **"Reset demo data"** in the footer.

---

## Brand & Design Tokens

- **Background**: `#FAF7F2` (Warm Alabaster)
- **Surface**: `#EFE8DC` (Sandstone Cream)
- **Text**: `#111111` (Deep Studio Ink)
- **Accent**: `#C4492A` (Terracotta Gel)
- **Available**: `#2D6A4F` (Studio Sage Green)
- **Booked**: `#8C857B` (Warm Stone Taupe)
- **Fonts**: `Syne` (Display) & `Plus Jakarta Sans` (UI / Body)

---

## Running Locally

```bash
cd studio-101
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

To run a production build locally:

```bash
npm run build
npm run start
```

---

## Editing Content (`/data/studio.json`)

All studio information is centralized in [`data/studio.json`](./data/studio.json):

- `brand`: Studio name, tagline, handle, operating hours (`openHour` / `closeHour`), and **Sample** address, floor area, ceiling height, and contact details.
- `spaces`: Gallery titles, descriptions, tags, and image paths.
- `rates` & `addons`: Hourly tiers (`Standard`, `Half-Day 4+ hrs`, `Full-Day 8+ hrs`) and optional production add-ons (currently marked **Sample**).
- `equipment`, `amenities`, `houseRules`, `faqs`, `shootTypes`: Full studio copy.

---

## Replacing Placeholder Images (`/public/images`)

The clean `STUDIO 101` brand mark is saved at `public/images/studio-101-logo.png`.  
Gallery and hero images currently use brand-colored architectural placeholders. Replace them with clean, high-resolution studio photographs (without Instagram UI) using these filenames:

- `public/images/hero-cyc-stage.svg` → replace with wide cyclorama shoot wall photo (update path in `data/studio.json`)
- `public/images/set-lounge.svg` → replace with living-room sofa set photo
- `public/images/set-arch-backdrop.svg` → replace with arched alcove / backdrop setup photo
- `public/images/set-vanity-mua.svg` → replace with Vanity & MUA room photo
- `public/images/set-lighting-rig.svg` → replace with colored lighting / parabolic studio bay photo
- `public/images/set-podcast-creator.svg` → replace with podcast & creator setup photo

*(Update the matching `image` paths inside `data/studio.json` if you switch extensions from `.svg` to `.jpg` or `.webp`.)*

---

## Deploying to Vercel

1. Push the `studio-101` directory to a GitHub, GitLab, or Bitbucket repository.
2. In the [Vercel Dashboard](https://vercel.com/new), click **Add New → Project** and import the repository.
3. Keep the default **Next.js** framework preset (`npm run build` / `.next` output).
4. Click **Deploy**. No environment variables are required.

Or deploy directly from the terminal using the Vercel CLI:

```bash
npx vercel --prod
```
