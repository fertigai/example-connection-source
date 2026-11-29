export async function run(ctx) {
  const baseUrl = ctx.connection.base_url.replace(/\/$/, "")
  const contactId = encodeURIComponent(ctx.params.contact_id)
  const response = await fetch(`${baseUrl}/contacts/${contactId}`, {
    headers: {
      "authorization": `Bearer ${ctx.connection.api_key}`,
    },
  })

  if (!response.ok) {
    return { status: response.status, data: { error: `Example CRM get_contact failed: ${await response.text()}` } }
  }
  return { status: response.status, data: await response.json().catch(() => null) }
}
