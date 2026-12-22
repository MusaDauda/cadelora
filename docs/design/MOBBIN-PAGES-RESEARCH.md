# Mobbin research: pricing and docs pages

Research date: 2026-12-22. Used Mobbin MCP `search_screens` on web with the task intent “Design and validate Cadelora pricing and docs pages against real web product patterns”.

## References reviewed

### Pricing

- [Mailchimp — Pricing Plans](https://mobbin.com/screens/deb43a09-d958-4d4d-b1d3-1d7f06790f25?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Plan cards sit above a single comparison table.
  - Each card keeps one large number, a short description, one primary action, and an overage note.
  - The comparison table uses one row per limit and one column per plan.
  - Pattern used in Cadelora: two plan cards (`Pro`, `Team`) with one large worker-minute number, a concise limit row, and a comparison table underneath.

- [Superhuman Docs — pricing/plan screen](https://mobbin.com/screens/c1d339a0-a335-48e4-ae4e-a1cbe58c01c1?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Keeps billing copy short and avoids dense pricing grids.

### Docs

- [Superhuman Docs — documentation page](https://mobbin.com/screens/7c5910f8-d915-4488-ace9-b492d4286fd1?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Persistent left navigation, one main reading column, generous whitespace.
  - Code blocks are clearly framed and separated from body copy.

- [Subframe — documentation page](https://mobbin.com/screens/a8f6525d-bd32-436a-b735-9013328d8161?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Grouped sidebar sections with one active item.
  - Short section headings, muted body copy, code examples with a small header bar.
  - Pattern used in Cadelora: grouped docs sidebar (`Start`, `Interfaces`, `Execution`, `Operations`), active accent line, dark framed code blocks, and a mobile chip navigation row.

- [Braintrust — code example modal](https://mobbin.com/screens/5779a27a-686f-4c69-9b79-cf77ef81464b?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Code examples use clear labels and separate the command from surrounding explanation.
  - Pattern used in Cadelora: terminal header labels (`POST /api/v1/jobs`, `tools/list`, `Node SDK`) and one example per interface.

- [Superhuman Docs — quickstart screen](https://mobbin.com/screens/9ed08485-80ad-468d-b199-a40e8f660764?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Quickstart is a short sequence of steps followed by one copyable code block.

- [Slite — docs/editor screen](https://mobbin.com/screens/ffe3aad6-20e6-4bfa-9ce1-84187df123c3?utm_source=other&utm_medium=ai-assistant&utm_source_platform=mcp)
  - Uses short headings and scannable grouped content rather than long prose walls.

## Design decisions carried into the pages

### Pricing

- Two plan cards only: `Pro` and `Team`, matching the plans the API actually exposes.
- Real limits only: Pro 120 worker minutes/month and 5 concurrent runs; Team 600 worker minutes/month and 20 concurrent runs.
- Soft cap with metered overage on both plans.
- No invented dollar prices, seats, Free tier, or Enterprise tier. Stripe Checkout shows the current price, tax and invoice.
- Comparison table below the cards, matching Mailchimp’s card-plus-table structure.
- Billing steps and a short FAQ below the table; each answer names the actual behavior.

### Docs

- Persistent desktop sidebar with four groups and scroll-spy active state.
- Mobile uses a compact chip row instead of a drawer.
- Main column is one reading column with short sections and framed dark code blocks.
- Real examples from the repository: Node SDK quickstart, REST `POST /api/v1/jobs` returning the admitted job, MCP `tools/list`, Node install, sandbox transcript, and ops endpoints.
- Task table lists all 10 shipped built-in tasks with payload fields.
- Links point to the live OpenAPI contract, `llms.txt`, pricing page and GitHub quickstart.

### Figma

Both pages were built in the master Figma file `vUIPqymrLyxpth6FpzjJUt`:

- Pricing desktop: node `17:2`
- Pricing mobile: node `17:398`
- Docs desktop: node `17:800`
- Docs mobile: node `17:1290`

### Live routes

- `/pricing`
- `/docs`

Both are public for signed-out and signed-in visitors, and both use the shared public header/footer and live `/api/v1/status` footer indicator.
