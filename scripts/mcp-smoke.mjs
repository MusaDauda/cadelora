#!/usr/bin/env node
// Smoke-test a Cadelora MCP server with an API key.
// Usage: CADELORA_API_KEY=cdlr_live_... node scripts/mcp-smoke.mjs [baseUrl]
const baseUrl = (process.argv[2] || process.env.CADELORA_URL || 'http://localhost:8090').replace(/\/+$/, '')
const apiKey = process.env.CADELORA_API_KEY
if (!apiKey) {
  console.error('Set CADELORA_API_KEY to a cdlr_live_... workspace key.')
  process.exit(1)
}

async function rpc(id, method, params = {}) {
  const resp = await fetch(`${baseUrl}/mcp`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  })
  const text = await resp.text()
  if (!resp.ok) throw new Error(`MCP HTTP ${resp.status}: ${text.slice(0, 300)}`)
  const line = text.startsWith('event:') || text.startsWith('data:')
    ? text.split('\n').find((l) => l.startsWith('data:'))?.slice(5).trim()
    : text
  const out = JSON.parse(line || text)
  if (out.error) throw new Error(`MCP error: ${out.error.message}`)
  return out.result
}

const init = await rpc(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'cadelora-smoke', version: '1.0.0' } })
console.log('MCP server:', init.serverInfo?.name, init.serverInfo?.version)
const tools = await rpc(2, 'tools/list')
console.log(`Tools: ${tools.tools.length}`)
const queues = await rpc(3, 'tools/call', { name: 'list_queues', arguments: {} })
if (queues.isError) throw new Error(`list_queues failed: ${JSON.stringify(queues.structuredContent)}`)
const count = queues.structuredContent?.queues?.length ?? 0
console.log(`Workspace queues: ${count}`)
console.log('MCP smoke test passed.')
