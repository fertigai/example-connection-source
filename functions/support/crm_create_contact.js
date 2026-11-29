export async function run(ctx) {
  const baseUrl = ctx.connection.base_url.replace(/\/$/, "")
  const response = await fetch(`${baseUrl}/contacts`, {
    method: "POST",
    headers: {
      "authorization": `Bearer ${ctx.connection.api_key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      name: ctx.params.name,
      email: ctx.params.email,
    }),
  })

  if (!response.ok) {
    return { status: response.status, data: { error: `Example CRM create_contact failed: ${await response.text()}` } }
  }
  return { status: response.status, data: await response.json().catch(() => null) }
}
