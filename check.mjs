import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const jsonFiles = [
  "integration-source.json",
  "connections/support/crm.json",
  "actions/support/crm_create_contact.json",
  "functions/support/crm_get_contact.json",
]
await Promise.all(jsonFiles.map(async (path) => JSON.parse(await readFile(path, "utf8"))))

const load = async (path) =>
  import(`data:text/javascript,${encodeURIComponent(await readFile(path, "utf8"))}`)
const { run: createContact } = await load("actions/support/crm_create_contact.js")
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
  { id: "contact_123" },
)
assert.equal(requests[0].url, "https://api.example.com/contacts")
assert.equal(requests[0].options.method, "POST")

assert.deepEqual(
  await getContact({ connection, params: { contact_id: "contact/123" } }),
  { id: "contact_123" },
)
assert.equal(requests[1].url, "https://api.example.com/contacts/contact%2F123")

globalThis.fetch = async () => ({
  ok: false,
  status: 401,
  text: async () => "Unauthorized",
})
await assert.rejects(
  getContact({ connection, params: { contact_id: "contact_123" } }),
  /401 Unauthorized/,
)

console.log("Example source check passed")
