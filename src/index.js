import Resolver from "@forge/resolver";
import { loadPromises, savePromises, rankPromises } from "./lib/promises";

const resolver = new Resolver();

resolver.define("getBoard", async () => {
  const promises = await loadPromises();
  return { ranked: rankPromises(promises), promises };
});

resolver.define("addPromise", async ({ payload }) => {
  const { customer, amount, dueDate, note, issueKey } = payload || {};
  if (!customer || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !dueDate) {
    return { error: "Customer, a positive amount, and a due date are required." };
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
  const next = [entry, ...promises];
  await savePromises(next);
  return { ranked: rankPromises(next), promises: next };
});

resolver.define("markCustomerPaid", async ({ payload }) => {
  const customer = String((payload || {}).customer || "").trim().toLowerCase();
  if (!customer) return { error: "Customer is required." };
  const promises = await loadPromises();
  const next = promises.map((p) =>
    p.customer.trim().toLowerCase() === customer && p.status === "open"
      ? { ...p, status: "paid" }
      : p,
  );
  await savePromises(next);
  return { ranked: rankPromises(next), promises: next };
});

resolver.define("getIssuePromises", async ({ context }) => {
  const issueKey = context?.extension?.issue?.key || "";
  const promises = await loadPromises();
  const mine = promises.filter(
    (p) => p.issueKey && p.issueKey.toUpperCase() === issueKey.toUpperCase(),
  );
  return { issueKey, ranked: rankPromises(mine), promises: mine };
});

export const handler = resolver.getDefinitions();
