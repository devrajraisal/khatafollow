import React, { useEffect, useState } from "react";
import ForgeReconciler, {
  Text,
  Button,
  TextField,
  Heading,
  Box,
  Stack,
  Inline,
  Badge,
  SectionMessage,
} from "@forge/react";
import { invoke } from "@forge/bridge";

function App() {
  const [ranked, setRanked] = useState([]);
  const [error, setError] = useState("");
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");

  async function refresh() {
    const data = await invoke("getBoard");
    setRanked(data.ranked || []);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function add() {
    setError("");
    const data = await invoke("addPromise", { customer, amount, dueDate, note });
    if (data.error) {
      setError(data.error);
      return;
    }
    setCustomer("");
    setAmount("");
    setDueDate("");
    setNote("");
    setRanked(data.ranked || []);
  }

  async function markPaid(name) {
    const data = await invoke("markCustomerPaid", { customer: name });
    if (!data.error) setRanked(data.ranked || []);
  }

  const total = ranked.reduce((s, c) => s + c.total, 0);

  return (
    <Box padding="space.200">
      <Stack space="space.200">
        <Heading size="large">KhataFollow — who do we follow up first?</Heading>
        <Text>
          Customer payment promises, ranked by overdue days, amount, and open
          count. Every rank shows its reason in plain words. Total open:{" "}
          {total.toLocaleString("en-US")}
        </Text>
        {error ? (
          <SectionMessage appearance="error">
            <Text>{error}</Text>
          </SectionMessage>
        ) : null}
        <Heading size="medium">Add a promise</Heading>
        <Inline space="space.100">
          <TextField
            name="customer"
            label="Customer"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
          />
          <TextField
            name="amount"
            label="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <TextField
            name="dueDate"
            label="Due date (YYYY-MM-DD)"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <TextField
            name="note"
            label="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Inline>
        <Button appearance="primary" onClick={add}>
          Add promise
        </Button>
        <Heading size="medium">Follow-up list</Heading>
        {ranked.length === 0 ? (
          <Text>Nothing open. Every promise is paid.</Text>
        ) : (
          ranked.map((c, i) => (
            <Box key={c.customer} padding="space.150">
              <Stack space="space.100">
                <Inline space="space.100">
                  <Heading size="small">
                    {i + 1}. {c.customer}
                  </Heading>
                  <Badge>{c.total.toLocaleString("en-US")}</Badge>
                  {c.worstDays >= 7 ? (
                    <Badge appearance="removed">Overdue</Badge>
                  ) : null}
                </Inline>
                <Text>{c.reason}</Text>
                <Text>{c.reminder}</Text>
                <Button onClick={() => markPaid(c.customer)}>
                  Mark paid
                </Button>
              </Stack>
            </Box>
          ))
        )}
        <Text>
          Agents can work this same list through the KhataFollow MCP tools:
          get overdue promises, add a promise, mark paid.
        </Text>
      </Stack>
    </Box>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
