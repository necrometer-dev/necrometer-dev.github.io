# necrometer.dev

Landing page for **necrometer.dev** — active-active High-Availability (HA), stateless, permissively licensed (**Apache-2.0 / MIT**) financial knowledge and market intelligence APIs for AI agents (**SEC EDGAR**, **OpenBB API**, **US Macro & Rates**, **STOCK Act Disclosures**, **Doc & Web Reader**, and **Quant Signals & GDELT**) in Private Beta.

## Architecture

- **Phase 1 (current):** Zero-dependency static site hosted on GitHub Pages (`index.html`, `styles.css`, `app.js`, `favicon.svg`).
- **Phase 2 (upcoming):** Automated key gateway & private cloud container proxy. To enable live waitlist/key submissions, set `WAITLIST_ENDPOINT` in [`app.js`](app.js) to accept `POST` JSON requests with `{ contact, workloads, note, submitted_at }`.

## Files

- `CNAME` — custom domain (`necrometer.dev`)
- `index.html` — landing page and private beta access card
- `styles.css` — dark monochrome stylesheet
- `app.js` — form validation, Phase 1 static confirmation / Phase 2 endpoint hook, copy helpers
- `favicon.svg` — site icon
- `LICENSE` — MIT License
