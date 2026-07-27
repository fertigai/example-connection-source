export async function run(ctx) {
  const baseUrl = ctx.connection.base_url.replace(/\/$/, "")
  const contactId = encodeURIComponent(ctx.params.contact_id)
  const response = await fetch(`${baseUrl}/contacts/${contactId}`, {
    headers: {
      "authorization": `Bearer ${ctx.connection.api_key}`,
    },
  })

  if (!response.ok) {
    throw new Error(`Example CRM get_contact failed: ${response.status} ${await response.text()}`)
  }
  return response.json()
}
