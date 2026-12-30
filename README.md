# DineFlow — Mobile App Showcase

A front-end-only interactive mobile UI concept with two iPhone-style screens:
- Customer profile and account settings.
- Food delivery home screen with categories, search, product cards and cart.

## Project structure
- `index.html` — app showcase markup
- `css/style.css` — pastel presentation, phone mockups and responsive UI
- `js/app.js` — category filtering, search, cart and navigation interactions

## Run locally
Open `index.html` in a browser. Internet access is needed for Google Fonts and Unsplash food/profile images.

## Demo scope
Cart state is saved in browser LocalStorage. Checkout, account pages and service navigation are demo interactions only; there is no backend, authentication, payment gateway or cross-device order sync.

## GitHub Pages
The workflow in `.github/workflows/deploy.yml` deploys the repository root on pushes to `main`. Enable GitHub Pages for the repository with **GitHub Actions** as the build and deployment source if it is not already enabled.
