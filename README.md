# Haatly marketplace prototype

A responsive, buildless marketplace front-end based on the Bangladesh marketplace blueprint. This is a front-end prototype: customer accounts, seller verification, payment providers, order fulfillment, refunds, and admin data need production services before launch.

## Preview

From this folder, run `node preview.mjs`, then open `http://127.0.0.1:4174/`. The preview server serves `dist/` and has no dependencies.

## Pages

- `dist/index.html` - customer storefront, category browsing, product details, wishlist, cart, voucher, demo checkout, and order placeholder.
- `dist/seller.html` - seller dashboard, sample orders and inventory, listing draft modal, and sample sales chart.
- `dist/admin.html` - admin overview, seller/listing queues, dispute and finance alert cards.

Each of the six product categories contains 50 generated sample listings. Product photography is bundled locally in `dist/assets/photos`, so product images do not depend on third-party image hosts. Cart and wishlist state persist in browser local storage. Prices use BDT. The language control currently demonstrates a Bangla/English switch state; complete translations remain a production task.

## Hosting

## GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the contents of `dist/` to GitHub Pages whenever a commit is pushed to `main`. To enable it, create a GitHub repository, push this project to its `main` branch, then choose **Settings → Pages → Build and deployment → GitHub Actions**. The first workflow run deploys the site. The workflow needs the repository's default `GITHUB_TOKEN` permissions for Pages deployments.

Google sign-in uses Supabase Auth. The project URL and publishable key are used in the browser; the Google client secret is stored in Supabase and is not part of this repository. Email/mobile demo sign-in still stores accounts in the browser, so it is not a production account system. Seller verification, payments, order fulfillment, refunds, and admin data also need production services before launch.
