# TickTalk — Indian Railway Waiting List Decision Assistant

> **Ticket ka tension? Let's talk!**
> An explainable, browser-based Indian Railway waiting list (WL) clarity prototype that turns raw waitlist numbers into a transparent confirmation score, plain-English reasoning, an **Act-By** decision deadline, and backup travel options.

---

## Why TickTalk?

Most railway ticket trackers show a single, opaque percentage (e.g. `42% chance`) without telling passengers **why** or **when to stop waiting**. By the time a waitlist stalls close to departure, alternative trains and AC buses are either sold out or significantly costlier.

**TickTalk** shifts the focus from *blind prediction* to *explainable decision-making*:
1. **Transparent 6-Factor Score (`5` to `95`)** — Every point added or deducted is visible and explained.
2. **Ticket Talks** — Conversational breakdown showing positive signals and risk flags in plain language.
3. **Clear Verdict (`WAIT` / `WATCH` / `SWITCH`)** — Paired with an actionable **Act-By Date** so passengers never miss the safe window to switch.
4. **Live What-If Simulator** — Drag the current WL slider to see score, verdict, factor bars, and trend graph update in real time.
5. **Backup Alternatives Explorer** — Filterable and sortable simulated alternate trains and buses along the same corridor.
6. **Zero-Backend Browser Persistence** — Demo authentication and saved ticket rechecks powered by `localStorage` and `sessionStorage`.

---

## Key Features

| Module | What It Does |
| :--- | :--- |
| **Home (`home/home.html`)** | Rail-tech hero with live WL intelligence preview card, problem overview, 4-step workflow, capabilities grid, stats strip, and sample score preview. |
| **Check PNR (`check/check.html`)** | Direct **10-digit PNR lookup** with numeric validation, live resolved PNR snapshot (train, route, date, class/quota, initial & current WL), 3 1-click Demo PNRs (`4128956321` Wait, `6519042817` Watch, `8245109364` Switch), and deterministic lookup for any 10-digit PNR. |
| **Result Dashboard (`result/result.html`)** | Animated confirmation ring, Verdict & Act-By card, 4 summary tiles, smart risk banner, animated *Ticket Talks* chat, 6-factor breakdown, interactive What-If slider, and SVG WL movement + projection chart. |
| **Alternatives (`alternatives/alternatives.html`)** | Simulated backup trains, AC buses, and **2-leg Connecting Split Routes (Train + Bus / Train + Train)** via intermediate junction hubs with animated filter tabs (`All` / `Trains` / `Buses` / `Connecting`), sorting (`Earliest`, `Cheapest`, `Shortest`), and leg-by-leg detail modal. |
| **My Tickets (`my-tickets/my-tickets.html`)** | Protected dashboard to filter saved tickets by risk (`Good`, `Uncertain`, `High risk`), recheck scores in one click, reopen full results, or delete cards. |
| **Auth (`login/` & `signup.js/`)** | Browser-local demo sign-up and login with 1-click demo account fill (`demo@ticktalk.app` / `demo123` pre-seeded with 3 sample tickets). |
| **About & Contact (`about/`, `contact/`)** | Full scoring formula documentation, future roadmap, demo contact form (`localStorage`), and interactive FAQ accordion. |

---

## Deterministic Scoring Engine (`shared/JS/engine.js`)

Every ticket starts at a **base score of `50`** and evaluates **6 deterministic rules**, clamped between **`5` and `95`**:

| # | Factor | Logic Summary | Point Range |
| :-: | :--- | :--- | :---: |
| 1 | **Current WL** | Adjusted by class factor (`1A: 0.6`, `2A: 0.8`, `SL: 1.3`, `3A/CC/3E: 1.0`) | `+30` to `-22` |
| 2 | **WL Movement** | `(initialWL - currentWL) / initialWL` progression ratio | `+15` to `-10` |
| 3 | **Days Left** | Days remaining from today to journey date | `+10` to `-15` |
| 4 | **WL Category** | Quota priority: `GNWL` (+8), `PQWL` (+2), `RLWL` (-4), `TQWL` (-10) | `+8` to `-10` |
| 5 | **Route Trend** | Deterministic corridor signal from `trainNumber % 3` | `+5` to `-8` |
| 6 | **Season & Day** | Peak months (Mar, May, Jun, Oct, Nov) & weekend departures (Fri/Sun) | `+2` to `-6` |

### Verdict & Act-By Mapping

- **Score `70 – 95` (`Good signs` → `WAIT`)**: Waiting is reasonable; Act-By is `1 day` before departure.
- **Score `40 – 69` (`Uncertain` → `WATCH`)**: Keep a backup ready; Act-By is `3 days` before departure.
- **Score `5 – 39` (`High risk` → `SWITCH`)**: Book an alternative now; Act-By is `Today`.

---

## Project Structure

```text
hackathon_02/
├── index.html                  # Root redirect to home/home.html
├── README.md                   # Project overview & quickstart
├── PRD.md                      # Product Requirements Document
├── MVP.md                      # Minimum Viable Product specification
├── assets/
│   └── logo-icon.svg           # TickTalk rail-ticket badge SVG logo
├── shared/
│   ├── CSS/
│   │   ├── base.css            # Rail-tech design tokens, reset, grid, cards, forms
│   │   ├── buttons.css         # Unified button system & loading states
│   │   └── navbar.css          # Sticky navbar, drawer, mobile bottom bar, footer
│   └── JS/
│       ├── data.js             # Stations, classes, quotas, sample trains/buses, demo seed
│       ├── engine.js           # 6-factor deterministic WL scoring engine
│       ├── auth.js             # localStorage / sessionStorage auth & ticket CRUD
│       └── common.js           # Shared SVG icon registry, nav/footer, toast & helpers
├── home/                       # Landing page (home.html, home.css, home.js)
├── check/                      # Ticket entry & presets (check.html, check.css, check.js)
├── result/                     # Score dashboard & What-If (result.html, result.css, result.js)
├── alternatives/               # Backup trains & buses (alternatives.html, .css, .js)
├── my-tickets/                 # Saved tickets manager (my-tickets.html, .css, .js)
├── about/                      # Methodology, roadmap & stack (about.html, .css, .js)
├── contact/                    # Contact form & FAQ (contact.html, .css, .js)
├── login/                      # Demo login (login.html, .css, .js)
└── signup.js/                  # Demo registration (signup.html, .css, .js)
```

---

## Running Locally

Because TickTalk uses zero build tools, frameworks, or backend servers, you can run it immediately with any static HTTP server (or open `home/home.html` directly):

```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open **`http://localhost:8080/`** in your browser.

### Demo Credentials & Demo PNRs (Pre-seeded)
- **Demo PNRs:** `4128956321` (`WAIT`), `6519042817` (`WATCH`), `8245109364` (`SWITCH`) — or enter any 10 digits.
- **Email:** `demo@ticktalk.app`
- **Password:** `demo123`
- Includes **3 pre-saved PNR tickets** covering `WAIT`, `WATCH`, and `SWITCH`.

---

## Disclaimer

> **Simulated Data Notice:** TickTalk is an independent waiting-list decision assistant web application. All confirmation scores, route trends, direct trains/buses, and connecting split paths are **simulated deterministic sample data** and do not connect to IRCTC or Indian Railways APIs. TickTalk never guarantees a confirmed berth — always verify live status on official railway channels before travel.
