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

const requests = []
globalThis.fetch = async (url, options = {}) => {
  requests.push({ url, options })
  return {
    ok: true,
    status: 200,
    json: async () => ({ id: "contact_123" }),
    text: async () => "",
  }
}

const connection = { base_url: "https://api.example.com/", api_key: "" }
assert.deepEqual(
  await createContact({ connection, params: { name: "Ada Lovelace", email: "ada@example.com" } }),
  { status: 200, data: { id: "contact_123" } },
)
assert.equal(requests[0].url, "https://api.example.com/contacts")
assert.equal(requests[0].options.method, "POST")

assert.deepEqual(
  await getContact({ connection, params: { contact_id: "contact/123" } }),
  { status: 200, data: { id: "contact_123" } },
)
assert.equal(requests[1].url, "https://api.example.com/contacts/contact%2F123")

globalThis.fetch = async () => ({
  ok: false,
  status: 401,
  text: async () => "Unauthorized",
})
assert.deepEqual(
  await getContact({ connection, params: { contact_id: "contact_123" } }),
  { status: 401, data: { error: "Example CRM get_contact failed: Unauthorized" } },
)
assert.deepEqual(
  await createContact({ connection, params: { name: "Ada Lovelace", email: "ada@example.com" } }),
  { status: 401, data: { error: "Example CRM create_contact failed: Unauthorized" } },
)

console.log("Example source check passed")
