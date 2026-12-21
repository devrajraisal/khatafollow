import { loadPromises, savePromises, rankPromises } from "./lib/promises";

// Rovo actions — also exposed as MCP tools via the rovo:mcp module, so
// agents (Rovo Studio, Claude, Cursor) can work the same follow-up list
// the team sees on the KhataFollow board.

export async function getOverdue({ limit } = {}) {
  const promises = await loadPromises();
  const ranked = rankPromises(promises);
  const n = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Number(limit) : 10;
  return {
    totalOpenAmount: ranked.reduce((s, c) => s + c.total, 0),
    customers: ranked.slice(0, n).map((c) => ({
      customer: c.customer,
      totalDue: c.total,
      openPromises: c.count,
      worstOverdueDays: c.worstDays,
      reason: c.reason,
      reminderMessage: c.reminder,
    })),
  };
}

export async function addPromise({ customer, amount, dueDate, note, issueKey } = {}) {
  if (!customer || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !dueDate) {
    return { error: "customer, a positive amount, and dueDate (YYYY-MM-DD) are required." };
  }
  const promises = await loadPromises();
  const entry = {
    id: `p-${Date.now()}`,
    customer: String(customer).trim(),
    amount: Number(amount),
    dueDate: String(dueDate),
    note: String(note || "").trim(),
    issueKey: String(issueKey || "").trim(),
    status: "open",
    demo: false,
  };
  await savePromises([entry, ...promises]);
  return { added: entry };
}

export async function markPaid({ customer } = {}) {
  const target = String(customer || "").trim().toLowerCase();
  if (!target) return { error: "customer is required." };
  const promises = await loadPromises();
  let marked = 0;
  const next = promises.map((p) => {
    if (p.customer.trim().toLowerCase() === target && p.status === "open") {
      marked += 1;
      return { ...p, status: "paid" };
    }
    return p;
  });
  await savePromises(next);
  return { customer, markedPaid: marked };
}
