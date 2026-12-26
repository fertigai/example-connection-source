export async function run(ctx) {
  const baseUrl = ctx.connection.base_url.replace(/\/$/, "")
  const response = await fetch(baseUrl + "/contacts", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + ctx.connection.api_key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: ctx.params.name,
      email: ctx.params.email,
    }),
  })

  if (!response.ok) {
    return {
      status: response.status || 502,
      data: { error: "Example CRM: " + (response.error ?? response.body) },
    }
  }
  return { status: response.status, data: response.body ? JSON.parse(response.body) : null }
}
