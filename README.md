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

Google and Facebook sign-in use Supabase Auth. The project URL and publishable key are used in the browser; OAuth client secrets stay in Supabase and are not part of this repository. Customer email/mobile demo sign-in still stores accounts in the browser, so it is not a production customer account system.

## Seller Centre setup

`dist/seller.html` provides Google/Facebook and email-password authentication, seller applications, application status, store profiles, image uploads, and product drafts using Supabase. Before using it, open the project's Supabase Dashboard, go to **SQL Editor**, and run [`dist/seller-centre-setup.sql`](dist/seller-centre-setup.sql). This creates seller profile and product tables with row-level security and a public image bucket; sellers can only access their own records and cannot change review status. Approved seller listings appear in the marketplace catalog. Configure the site URL and redirect URLs in Supabase Auth for `https://plabon34.github.io/haatly-marketplace/` and `https://plabon34.github.io/haatly-marketplace/seller.html`.

After you apply the SQL and sign in, submit a seller application from Seller Centre. For initial review, use Supabase SQL Editor to set a seller profile's `status` to `approved`, then approve the seller's photo-backed listing in `seller_products`. Only approved listings from approved sellers appear in the storefront. For general email-password signup, configure custom SMTP in Supabase Auth; its default sender is only for limited testing. For the browser admin portal, an authenticated user's Supabase `app_metadata.marketplace_role` must be set to `admin` by a trusted administrator process. Do not store admin roles in editable user metadata.

Orders, shipping labels, customer returns, payment processing, and payouts are not connected to production services yet. The Seller Centre labels these areas as unavailable rather than showing demo financial data.
