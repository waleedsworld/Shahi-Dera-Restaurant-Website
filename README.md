# Shahi Dera — Authentic Pakistani Cuisine 🍛

> A warm, single-page restaurant website for **Shahi Dera**, bringing the *Taste of Pakistan* to the heart of Lakemba, Sydney. Biryani, karahi, nihari, seafood, and Pakistani-Chinese street food — all plated up in a fast, mobile-friendly React site.

Built with React + Vite + Tailwind and a sprinkle of [shadcn/ui](https://ui.shadcn.com/) components. No database, no backend — just a crisp, deploy-anywhere front end that loads in a bite. 😋

---

## 🌶️ Live demo

**Deploying soon** — screenshots below so you can feast with your eyes in the meantime.

---

## 📸 A taste of the pages

| Home | Menu |
| --- | --- |
| ![Home page](docs/media/home.png) | ![Menu page](docs/media/menu.png) |

| About | Contact |
| --- | --- |
| ![About page](docs/media/about.png) | ![Contact page](docs/media/contact.png) |

<p align="center">
  <img src="docs/media/mobile-home.png" alt="Mobile home view" width="300" />
  <br />
  <em>Fully responsive — looks just as good in your pocket.</em>
</p>

---

## ✨ Features

- **Four hand-crafted pages** — Home, About, Menu, and Contact — all in a snappy single-page app (no full reloads, no waiting for the naan to reheat).
- **A menu worth drooling over** — six categories (Lahori Breakfast, Main Curries, Traditional Classics, Rice & Biryani, Seafood, Pakistani-Chinese) with dishes, descriptions, and prices.
- **Buttons that actually do something** — "Call Now" dials the restaurant, "Get Directions" and "Open in Google Maps" launch turn-by-turn directions, and "Order Now" whisks you to the menu.
- **A working contact form** — native validation plus a friendly "Shukriya!" confirmation on submit (wire it to your mail service of choice when you're ready to take bookings online).
- **Mobile-first & responsive** — a slide-down mobile menu, fluid type, and padding that behaves on every screen size.
- **Smooth navigation** — pages scroll back to the top as you move around, so you always start at the beginning of the story.
- **SEO & social ready** — meaningful `<title>`, description, and Open Graph tags baked into `index.html`.
- **Dark, elegant theme** — a moody black backdrop with signature emerald-green accents.

---

## 🚀 Getting started (beginner-friendly)

You'll need [Node.js](https://nodejs.org/) (version 18 or newer) installed. That's the only prerequisite — promise.

**1. Grab the code**

```bash
git clone https://github.com/waleedsworld/Shahi-Dera-Restaurant-Website.git
cd Shahi-Dera-Restaurant-Website
```

**2. Install the ingredients (dependencies)**

```bash
npm install
```

**3. Fire up the kitchen (dev server)**

```bash
npm run dev
```

Vite will print a local URL (usually `http://localhost:3000`). Open it in your browser and you're in. Changes you make to the code hot-reload instantly. 🔥

**4. Plate it for production (build)**

```bash
npm run build
```

The optimized site lands in the `dist/` folder — ready to drop onto any static host.

**5. Taste-test the production build locally**

```bash
npm run preview
```

---

## 🧑‍🍳 Project structure

```
.
├── App.tsx              # The whole site — pages, header, footer, menu data
├── index.html           # HTML shell + SEO/OG meta
├── src/
│   ├── main.tsx         # React entry point
│   └── index.css        # Tailwind + base styles
├── components/
│   ├── ui/              # shadcn/ui building blocks (button, card, input…)
│   └── figma/           # ImageWithFallback helper
├── styles/globals.css   # Design tokens / theme variables
├── public/logo.png      # Shahi Dera logo (also the favicon)
└── docs/media/          # Screenshots used in this README
```

## 🛠️ Tech stack

- **React 18** + **TypeScript**
- **Vite** for lightning-fast dev & builds
- **Tailwind CSS** for styling
- **shadcn/ui** + **Radix UI** primitives
- **lucide-react** for icons

## 🧪 A/B testing

The site ships with a tiny, dependency-free experimentation harness in `src/lib/`:

- **`ab-testing.ts`** — deterministic per-visitor bucketing (an FNV-1a hash of `experimentId + visitorId`, so a visitor always sees the same variant), a `useExperiment` React hook, and exposure/conversion tracking that forwards to `gtag` / GTM `dataLayer` if present and re-emits a `sd:ab` DOM `CustomEvent` for anything else.
- **`experiments.ts`** — the catalogue of live experiments. The first live test tries three hero call-to-action labels (`hero_primary_cta_copy`).

Adding a test is a new entry in `experiments.ts` plus a `useExperiment(MY_EXPERIMENT)` call at the touch-point. QA can pin a variant from the console with `forceVariant("hero_primary_cta_copy", "order_now")`. No backend required — wire `registerSink(...)` to ship events wherever you like.

## 🎨 Customising the menu

All the dishes live in the `menuCategories` array near the top of `App.tsx`. Want to add the daily special? Drop a new object into the right category — name, description, price — and it appears on the Menu page automatically. Easy as (chana) daal.

## 📇 Attribution

Photography from [Unsplash](https://unsplash.com) (used under the Unsplash license) and UI components from [shadcn/ui](https://ui.shadcn.com/) (MIT). See `Attributions.md`.

## 📄 License

MIT — see `package.json`. Use it, remix it, feed it to the neighbourhood. 🥘
