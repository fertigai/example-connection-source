import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"))
await readJson("integration-source.json")
await readJson("connections/support/crm.json")

assert.ok(!existsSync("actions"), "actions/ is retired; ship post_conversation functions instead")
const presets = {
  "functions/support/crm_get_contact.json": "tool",
  "functions/support/crm_create_contact.json": "post_conversation",
}
for (const [path, type] of Object.entries(presets)) {
  const preset = await readJson(path)
  assert.equal(preset.type, type, path)
}

const load = async (path) =>
  import(`data:text/javascript,${encodeURIComponent(await readFile(path, "utf8"))}`)
const { run: createContact } = await load("functions/support/crm_create_contact.js")
const { run: getContact } = await load("functions/support/crm_get_contact.js")

// The script runtime's fetch resolves to a plain object, not a browser Response.
const requests = []
let response
globalThis.fetch = async (url, options = {}) => {
  requests.push({ url, options })
  return response
}

const connection = { base_url: "https://api.example.com/", api_key: "test-key" }
const get = () => getContact({ connection, params: { contact_id: "contact/123" } })
const create = () =>
  createContact({ connection, params: { name: "Ada Lovelace", email: "ada@example.com" } })

response = { status: 200, ok: true, statusText: "OK", headers: {}, body: '{"id":"contact_123"}' }
for (const run of [create, get]) {
  assert.deepEqual(await run(), { status: 200, data: { id: "contact_123" } })
}
assert.equal(requests[0].url, "https://api.example.com/contacts")
assert.equal(requests[0].options.method, "POST")
assert.deepEqual(JSON.parse(requests[0].options.body), {
  name: "Ada Lovelace",
  email: "ada@example.com",
})
assert.equal(requests[1].url, "https://api.example.com/contacts/contact%2F123")

response = { status: 204, ok: true, statusText: "No Content", headers: {}, body: "" }
for (const run of [create, get]) {
  assert.deepEqual(await run(), { status: 204, data: null })
}

response = { status: 401, ok: false, statusText: "Unauthorized", headers: {}, body: "Invalid API key" }
for (const run of [create, get]) {
  assert.deepEqual(await run(), { status: 401, data: { error: "Example CRM: Invalid API key" } })
}

response = { status: 0, ok: false, statusText: "", headers: {}, body: "", error: "connection refused" }
for (const run of [create, get]) {
  assert.deepEqual(await run(), { status: 502, data: { error: "Example CRM: connection refused" } })
}

console.log("Example source check passed")
