# B2G Tender & Election Ops Tracker

**Live Demo:** https://tharunrevelli.github.io/b2g-ops-tracker/

A simple, lightweight browser dashboard built with **HTML, CSS, and Vanilla JavaScript** to model the two core tracks of a B2G Management Trainee role:

1. **B2G Bid Management** (GeM, CPPP, State Portals, L1/QCBS models, margin % calculation, GFR/CVC compliance checklist)
2. **Election Webcasting & Operations** (District polling booth kit tracking, live stream status, SLA uptime %, and incident escalation logging)

> **Note:** Uses illustrative mock/sample data for demonstration only. Runs completely offline in any web browser with `localStorage` persistence and CSV export.

## Features
- **B2G Bid Tracker:** Add/delete tenders, toggle GFR/CVC compliance checklist status, search pipeline, view live KPIs (pipeline value, avg. margin %, compliance count), and export to CSV.
- **L1 & QCBS Calculator:** Compare vendors side-by-side under configurable Technical/Financial weights (default `70:30`) to identify both the **L1 (lowest cost)** and **QCBS winner**.
- **Election Ops Monitor:** Track polling booth 4G/5G kit status, live stream uptime %, filter by status, escalate incidents to a timestamped log, and export booth status to CSV.

## How to Run
1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser (no build step or server required).

## Files
- `index.html` — Layout and 3-tab dashboard UI
- `style.css` — Clean responsive styling
- `app.js` — Calculations, filtering, `localStorage` persistence, and CSV export logic
