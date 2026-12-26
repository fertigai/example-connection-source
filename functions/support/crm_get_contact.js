export async function run(ctx) {
  const baseUrl = ctx.connection.base_url.replace(/\/$/, "")
  const contactId = encodeURIComponent(ctx.params.contact_id)
  const response = await fetch(baseUrl + "/contacts/" + contactId, {
    headers: { "Authorization": "Bearer " + ctx.connection.api_key },
  })

  if (!response.ok) {
    return {
      status: response.status || 502,
      data: { error: "Example CRM: " + (response.error ?? response.body) },
    }
  }
  return { status: response.status, data: response.body ? JSON.parse(response.body) : null }
}
