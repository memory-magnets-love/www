# www

Public site for [memorymagnets.love](https://memorymagnets.love): plain HTML, CSS and a little JS in `public/`, no build step. Published to the `gh-pages` branch with `yarn deploy`.

## Pages

| Path | What it is | API calls |
| --- | --- | --- |
| `/` | Home: what it is, how it works, FAQ, contact | none |
| `/pricing/` | Plans from Stripe, starts sign-up Checkout | `GET /api/plans`, `POST /api/checkout/subscription` |
| `/gift/` | Gift terms from Stripe, starts gift Checkout | `GET /api/plans`, `POST /api/checkout/gift` |
| `/welcome/` | Checkout success (`MM_BILLING_CHECKOUT_SUCCESS_URL`) | none |
| `/link/` | Magic-link landing when the app isn't installed (`MM_AUTH_LINK_URL`) | none |
| `/redeem/` | Gift email landing, shows `?code=` (`MM_BILLING_GIFT_REDEEM_URL`) | none |
| `/account/` | Back from the Stripe portal (`MM_BILLING_PORTAL_RETURN_URL`) | none |
| `/signin/` | Email me a sign-in link | `POST /api/auth/links` |
| `/terms/`, `/privacy/`, `/refunds/` | Policies (old `*.html` URLs redirect) | none |

Prices are never written in the HTML: the API reads them from Stripe. `public/assets/config.js` holds the API base (localhost → `http://localhost:8000`, otherwise `https://api.memorymagnets.love`) and the store URLs.

## Scripts

- `yarn dev`: serves `public/` on http://localhost:8080 like GitHub Pages does.
- `yarn verify`: CNAME and `.nojekyll` are present, internal links resolve, every page links the three policies, and `.well-known` has no placeholders.
- `yarn verify:api`: production `GET /api/plans` answers with plans and gifts.
- `yarn deploy`: runs both verify scripts first, then pushes `public/` (dotfiles included) to `gh-pages`.

## Universal links

`well-known/` holds templates for `apple-app-site-association` and `assetlinks.json` (paths `/link` and `/redeem`). Once the app IDs exist, fill them in and copy the files to `public/.well-known/`. `yarn verify` refuses to deploy them with placeholders left in.
