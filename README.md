# PROCUREAI

An intelligent procurement management and decision-support workspace built with Flask. PROCUREAI evaluates vendor quotations against budget and delivery targets, calculates deterministic commercial and operational risk, routes multi-tier spend approvals, and syncs approved requests to Odoo ERP purchase orders.

---

## Core Capabilities

- **Deterministic Vendor Scoring:** Ranks supplier bids using a weighted model across price (35%), delivery performance (25%), reliability (20%), order accuracy (10%), and rating (10%).
- **Procurement Risk Engine:** Flags budget, delivery schedule, reliability, accuracy, and rating risks and classifies each bid into `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL` risk bands.
- **Role-Based Approval Routing:** Enforces spend thresholds on the server (`AUTO_APPROVED`, `MANAGER_APPROVAL`, `MANAGER_FINANCE_APPROVAL`) and restricts request visibility and approval/rejection actions by role.
- **AI Decision Rationale & Assistant:** Generates natural-language vendor recommendation summaries and provides an interactive procurement assistant backed by OpenAI or Gemini when configured.
- **Odoo ERP Integration & Demo Mode:** Connects to Odoo via XML-RPC for live vendor and purchase order operations, or runs self-contained with seeded mock data when `DEMO_MODE=true`.

---

## Quick Start

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/sudhanshu-cyb/Prochure-Ai.git
cd Prochure-Ai
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env` and adjust values as needed:

```bash
cp .env.example .env
```

Key environment variables:

| Variable | Purpose | Default / Example |
|---|---|---|
| `BACKEND_HOST` / `BACKEND_PORT` | Server bind address and port | `127.0.0.1` / `8000` |
| `DEMO_MODE` | Use built-in mock ERP data instead of live Odoo | `true` |
| `DATABASE_BACKEND` | Storage backend (`json` or `postgres`) | `json` |
| `DATABASE_URL` | PostgreSQL connection string (when `postgres` is enabled) | `postgresql://...` |
| `AI_ENABLED` / `AI_PROVIDER` | Enable AI summaries (`openai` or `gemini`) | `true` / `gemini` |
| `GEMINI_API_KEY` / `AI_API_KEY` | LLM API key | — |
| `GOOGLE_MAPS_API_KEY` | Location-based vendor search (`Find vendors`) | — |

### 3. Run the Application

```bash
python app.py
```

Open `http://127.0.0.1:8000` in your browser:
- `/` — Public product overview
- `/login` — Workspace sign-in
- `/dashboard` — Authenticated procurement workspace

---

## Demo Accounts

All demo accounts use the password **`password`**:

| Role | Email | Access Scope |
|---|---|---|
| **Admin** | `admin@demo.com` | Full system visibility, approvals, and purchase orders |
| **Manager** | `manager@demo.com` | Request review, vendor comparison, and manager-tier approvals |
| **Finance** | `finance@demo.com` | High-value spend approvals and purchase orders |
| **Employee** | `employee@demo.com` | Create and track own purchase requests |

---

## Project Structure

```text
Prochure-Ai/
├── app.py                     # Flask application, auth, SSR routes, and /api/* endpoints
├── config.py                  # Environment configuration loader
├── services/
│   ├── vendor_scoring.py      # Weighted supplier scoring engine
│   ├── risk_engine.py         # Deterministic commercial & delivery risk evaluator
│   ├── approval_engine.py     # Spend threshold & role authorization rules
│   ├── ai_service.py          # Recommendation explanation generator
│   ├── ai_assistant.py        # Conversational procurement assistant
│   ├── location.py            # Location-based vendor search provider
│   ├── odoo_client.py         # Odoo XML-RPC client with DEMO_MODE fallback
│   └── po_generator.py        # Purchase order formatting helpers
├── data/
│   ├── db.py                  # Persistence layer (JSON / PostgreSQL switch)
│   ├── postgres_db.py         # PostgreSQL storage helpers
│   ├── seed_data.py           # Seeded vendors, quotations, and purchase orders
│   └── purchase_requests.json # Local JSON request store
├── templates/                 # HTML shell (app.html) and legacy Jinja views
├── static/
│   ├── css/                   # Tokenized design system (app.css, landing.css, assistant.css)
│   └── js/                    # SPA router, workspace views, and assistant client (app.js)
├── prisma/                    # Prisma schema for PostgreSQL setups
├── tests/                     # Unit, authorization, and E2E test suites
└── design-notes.md            # UI audit, token plan, and quality sign-off
```

---

## Testing

Run the full test suite with `pytest`:

```bash
pytest -v
```

Check non-secret integration status at `GET /api/integrations/status` after signing in.
