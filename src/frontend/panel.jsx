import React, { useEffect, useState } from "react";
import ForgeReconciler, { Text, Heading, Box, Stack, Badge } from "@forge/react";
import { invoke } from "@forge/bridge";

function Panel() {
  const [data, setData] = useState(null);

  useEffect(() => {
    invoke("getIssuePromises").then(setData);
  }, []);

  if (!data) return <Text>Loading promises…</Text>;
  const ranked = data.ranked || [];

  return (
    <Box padding="space.100">
      <Stack space="space.100">
        <Heading size="small">Customer promises</Heading>
        {ranked.length === 0 ? (
          <Text>
            No promises linked to {data.issueKey || "this issue"} yet. Add one
            from the KhataFollow board with this issue key.
          </Text>
        ) : (
          ranked.map((c) => (
            <Box key={c.customer}>
              <Stack space="space.050">
                <Text>
                  {c.customer} — {c.total.toLocaleString("en-US")} open
                </Text>
                <Text>{c.reason}</Text>
                {c.worstDays >= 7 ? (
                  <Badge appearance="removed">Follow up first</Badge>
                ) : null}
              </Stack>
            </Box>
          ))
        )}
      </Stack>
    </Box>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <Panel />
  </React.StrictMode>,
);
