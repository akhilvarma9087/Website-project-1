# Vamsi Remodelling Ltd: website

A static, single-page site (HTML + CSS + a little JavaScript). Sections: hero, about, services carousel, before/after, reviews, quote banner and footer. The quote form opens as a pop-up from every "Request a quote" button. No build step. Open `index.html` in a browser, or upload the whole folder to any web host (Netlify, Vercel, GitHub Pages, cPanel, etc.).

```
index.html     page content
styles.css     all styling (colour and type tokens are at the top, in :root)
script.js      mobile menu, hero photo arrows, services carousel, before/after slider, quote pop-up and form
images/        photos (WebP) and favicon
fonts/         self-hosted Bricolage Grotesque + Instrument Sans (SIL Open Font Licence)
```

## Replace before going live

These are placeholders written so the design reads realistically. Swap them for real details:

| What | Where |
|---|---|
| Phone `020 7946 0123` (an Ofcom fictional number) | `index.html`: FAQ, quote section, footer (search `7946`) |
| Email `hello@vamsiremodelling.co.uk` | quote section and footer |
| Address (currently just "Hounslow, London TW3") | footer |
| "350+ happy clients" and the PS/JR/HK client initials | About section |
| **Customer reviews**: these are sample text, not real customers | Reviews section. Replace with genuine reviews only |
| **Before/after photos**: `before.webp` is a digitally aged copy of `after.webp` | `images/`. Use a real before/after pair from one project, taken from the same angle |
| Hero, service and banner photos (the main hero photo is yours; the rest are Unsplash stock) | `images/`. Ideally replace with your own project photos. The hero photo is 2000px wide, which is fine for most screens |
| Social links point to `#` | footer |
| Privacy policy link | footer |

## Connect the quote form

The form validates input and shows a thank-you message, but **does not send anything yet**. In `script.js`, find the `TODO` in the submit handler and send the data to a form service (e.g. Formspree, Basin or Netlify Forms) or your own endpoint, for example:

```js
await fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
```

## Photo credits

Stock photos are from Unsplash and used under the Unsplash Licence (free for commercial use, no attribution required).
