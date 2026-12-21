import { kvs } from "@forge/kvs";

const KEY = "khatafollow-promises-v1";

// DEMO rows, clearly labelled, seeded on first run so judges see the
// ranking immediately. Real teams replace them with their own promises.
function daysFromNow(days) {
  const d = new Date(Date.now() + days * 86_400_000);
  return d.toISOString().slice(0, 10);
}

const demoPromises = [
  { id: "demo-1", customer: "Ahmed Traders", amount: 12500, dueDate: daysFromNow(-9), note: "Invoice INV-1042 — cooking oil stock", issueKey: "", status: "open", demo: true },
  { id: "demo-2", customer: "Ali General Store", amount: 4800, dueDate: daysFromNow(-3), note: "Invoice INV-1057 — sugar, 40kg", issueKey: "", status: "open", demo: true },
  { id: "demo-3", customer: "Ali General Store", amount: 6200, dueDate: daysFromNow(-1), note: "Invoice INV-1061 — flour, 100kg", issueKey: "", status: "open", demo: true },
  { id: "demo-4", customer: "Fatima Mart", amount: 2100, dueDate: daysFromNow(2), note: "Invoice INV-1064 — tea, prepaid partly", issueKey: "", status: "open", demo: true },
  { id: "demo-5", customer: "Bilal Electronics", amount: 30000, dueDate: daysFromNow(-14), note: "Invoice INV-0998 — display units", issueKey: "", status: "open", demo: true },
];

export async function loadPromises() {
  const stored = await kvs.get(KEY);
  if (Array.isArray(stored)) return stored;
  await kvs.set(KEY, demoPromises);
  return demoPromises;
}

export async function savePromises(promises) {
  await kvs.set(KEY, promises);
}

export function overdueDays(promise) {
  const due = new Date(`${promise.dueDate}T00:00:00Z`).getTime();
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z").getTime();
  return Math.floor((today - due) / 86_400_000);
}

// Transparent ranking: overdue days matter most, then amount, then how
// many promises are open for the same customer. Reason shown in plain words.
export function rankPromises(promises) {
  const open = promises.filter((p) => p.status === "open");
  const byCustomer = new Map();
  for (const p of open) {
    const key = p.customer.trim().toLowerCase();
    const days = overdueDays(p);
    const existing = byCustomer.get(key);
    if (existing) {
      existing.total += p.amount;
      existing.count += 1;
      existing.worstDays = Math.max(existing.worstDays, days);
      existing.promises.push(p);
    } else {
      byCustomer.set(key, {
        customer: p.customer,
        total: p.amount,
        count: 1,
        worstDays: days,
        promises: [p],
      });
    }
  }
  const ranked = [...byCustomer.values()].map((c) => {
    const score = Math.max(c.worstDays, 0) * 10 + c.total / 100 + c.count * 5;
    const parts = [];
    if (c.worstDays >= 7) parts.push(`${c.worstDays} days overdue — follow up first`);
    else if (c.worstDays >= 1) parts.push(`${c.worstDays} day(s) overdue`);
    else if (c.worstDays === 0) parts.push("Due today");
    else parts.push(`Due in ${-c.worstDays} day(s)`);
    if (c.total >= 10000) parts.push("large amount");
    if (c.count > 1) parts.push(`${c.count} open promises`);
    return {
      ...c,
      score: Math.round(score * 10) / 10,
      reason: parts.join(" · "),
      reminder:
        `Hello ${c.customer}, a friendly reminder from our team: ` +
        `${c.total.toLocaleString("en-US")} is due` +
        (c.worstDays >= 1 ? ` (${c.worstDays} day(s) past the agreed date)` : "") +
        `. Please let us know when payment is on its way. Thank you!`,
    };
  });
  return ranked.sort((a, b) => b.score - a.score);
}
