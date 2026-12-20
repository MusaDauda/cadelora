# Cadelora Console roadmap (after the approved redesign)

These items are intentionally outside the approved redesign scope. Each needs product decisions or backend support before UI work starts.

## P0 — operational follow-through

1. **Saved views and filters**
   - Save Runs filters (status, queue, task, search) as named workspace views.
   - Needs `saved_views` table and CRUD API; keep default views local until then.

2. **Queue wait-time alerts**
   - Alert when the oldest ready run in a queue exceeds a threshold.
   - Needs per-queue threshold settings and notification event (`queue.wait_threshold`).

3. **Live execution logs**
   - Stream attempt logs while a run is active instead of polling.
   - Needs SSE or WebSocket endpoint scoped by workspace and attempt; keep polling fallback.

4. **Notification preferences**
   - Per-user notification routing (in-app, email, webhook) and quiet hours.
   - Needs user preference storage and delivery policy.

## P1 — operator efficiency

5. **Advanced job debugging**
   - Side-by-side attempt diff, replay preview, payload history and failed-step hints.
   - Backend already exposes replay preview and attempts; add a dedicated debug endpoint for diffs.

6. **Bulk operations**
   - Multi-select runs for cancel, replay and copy IDs.
   - Needs bulk endpoints with per-run results and partial failure reporting.

7. **Workspace management**
   - Rename workspace, transfer ownership, domain capture and workspace deletion UX.
   - Needs Clerk organization admin APIs and audit events.

8. **Role-based access improvements**
   - Custom roles, per-queue access and approval policies.
   - Needs backend permission model beyond the current owner/admin/operator/developer/billing/viewer roles.

9. **Usage forecasting**
   - Project month-end worker time and spend from daily usage.
   - Backend now exposes 14-day daily usage; add a longer history endpoint before showing forecasts.

10. **Observability integrations**
    - Connect OpenTelemetry, Datadog, Grafana or webhook exporters from Settings.
    - Needs integration config storage and outbound delivery workers.

## P2 — platform polish

11. **Custom dashboards**
    - Pin saved views, queue health and usage charts to a workspace home.
    - Needs dashboard layout storage and widget registry.

12. **Command palette enhancements**
    - Recent runs, quick actions (create schedule, pause queue) and fuzzy matching in the palette.
    - Current palette covers page navigation, theme and live run search.

## Already supported by the backend

- Run cancel/replay, queue pause/resume, schedule run-now, batch cancel and sandbox actions are available in the console and MCP.
- Daily worker usage for the last 14 UTC days is returned by `/api/v1/usage` and charted on Usage & billing.
