# Dine — Restaurant SaaS Experience

A premium, responsive, front-end-only showcase for a restaurant management SaaS platform.

## Experience
- Cinematic landing page with custom CSS motion and scroll-triggered reveals.
- QR-first digital menu and guest ordering journey.
- Kitchen display, floor/table overview and owner analytics previews.
- Interactive menu demo with category filters, cart, quantity removal and simulated checkout.
- Responsive desktop and mobile layouts.

## Demo scope
This repository currently contains a visual prototype only. All restaurant data is sample data. The ordering demo is simulated in the browser; there is no backend, authentication, database, payment processing, real kitchen sync, or live restaurant account isolation.

## Run locally
Open `index.html` in a browser. Internet access is used for Google Fonts, GSAP and Unsplash demo imagery. The page also includes CSS-based animation fallbacks and IntersectionObserver reveals.

## GitHub Pages
The workflow in `.github/workflows/deploy.yml` deploys the repository root when changes are pushed to `main`. Set GitHub Pages source to **GitHub Actions** in repository settings.
