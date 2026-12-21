# KhataFollow — customer promise tracker for Jira teams

Built for **Atlassian Codegeist 2026** (Apps for Business Teams + Atlassian MCP bonus).

Small business teams run customer credit on memory and spreadsheets: who promised
to pay, how much, and by when gets lost, and follow-ups happen late or not at all.
KhataFollow brings the shopkeeper's khata (ledger) into Jira:

- **Follow-up board (Jira global page):** record customer payment promises
  (customer, amount, due date, note, optional issue key). The board ranks who to
  follow up first — overdue days ×10 + amount/100 + open promises ×5 — and shows
  the reason in plain words next to every name, plus a ready-to-send reminder
  message. One click marks a customer paid.
- **Issue panel:** promises linked to the current issue, with the same ranking.
- **MCP tools (rovo:mcp):** the same three operations — `get-overdue-promises`,
  `add-customer-promise`, `mark-promise-paid` — exposed as MCP tools so Rovo
  agents and external MCP clients (Claude, Cursor) can work the follow-up list
  with the invoking user's permissions.

## How it works

- Forge UI Kit 2 frontend (`@forge/react`), resolvers in `src/index.js`.
- Storage: Forge KVS (`@forge/kvs`), one key, seeded with clearly labelled
  DEMO rows on first run so the ranking is visible immediately.
- Ranking logic is shared (`src/lib/promises.js`) between the UI and the
  Rovo actions (`src/actions.js`) — one source of truth, no black box.

## Run it

```
npm install
forge register   # first time only
forge deploy
forge install    # pick your Jira site
```

## About the builder

Devraj Raisal — final-year Software Engineering student, MUET SZAB Khairpur,
Pakistan. "I build software for shops that still run on paper." KhataFollow is
the Jira-native sibling of BolKhata, his voice-first ledger for Pakistani
shopkeepers. Portfolio: https://devrajraisal.dev · GitHub: github.com/devrajraisal
