# www

Public site for [memorymagnets.love](https://memorymagnets.love): plain HTML, CSS and a little JS at the repo root, no build step. GitHub Pages serves `main`, so merging to main is deploying.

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

Prices are never written in the HTML: the API reads them from Stripe. `assets/config.js` holds the API base (localhost → `http://localhost:8000`, otherwise `https://api.memorymagnets.love`) and the store URLs.

## Scripts (run before merging to main)

- `yarn dev`: serves the site on http://localhost:8080 like GitHub Pages does.
- `yarn verify`: CNAME and `.nojekyll` are present, internal links resolve, every page links the three policies, and `.well-known` has no placeholders.
- `yarn verify:api`: production `GET /api/plans` answers with plans and gifts.

## Universal links

`well-known/` holds templates for `apple-app-site-association` and `assetlinks.json` (paths `/link` and `/redeem`). Once the app IDs exist, fill them in and copy the files to `.well-known/`. `yarn verify` fails if they still hold placeholders.
