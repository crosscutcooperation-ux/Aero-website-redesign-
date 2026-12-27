import { projectTypes } from "../../content";

const limits = {
  Name: 100,
  Email: 200,
  Company: 120,
  Phone: 40,
  "Project type": 80,
  Budget: 80,
  Timeline: 80,
  Message: 3000,
} as const;

type Field = keyof typeof limits;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return Response.json({ error: "Invalid origin" }, { status: 403 });
      }
    } catch {
      return Response.json({ error: "Invalid origin" }, { status: 403 });
    }
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Invalid content type" }, { status: 415 });
  }

  let data: Record<string, unknown>;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > 8000) throw new Error("Request too large");
    data = JSON.parse(body);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid request");
  } catch {
    return Response.json({ error: "Invalid enquiry" }, { status: 400 });
  }

  // A hidden field catches basic automated submissions without contacting Discord.
  if (data.website) return Response.json({ ok: true });
  const values = {} as Record<Field, string>;
  for (const key of Object.keys(limits) as Field[]) {
    if (typeof data[key] !== "string" || data[key].length > limits[key]) {
      return Response.json({ error: "Invalid enquiry" }, { status: 400 });
    }
    values[key] = data[key].trim();
  }
  if (
    values.Name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.Email) ||
    !projectTypes.includes(values["Project type"] as (typeof projectTypes)[number]) ||
    values.Message.length < 20
  ) {
    return Response.json({ error: "Please check the required fields" }, { status: 400 });
  }

  const webhook = process.env.AERO_DISCORD_WEBHOOK_URL;
  if (!webhook) return Response.json({ error: "Enquiry service unavailable" }, { status: 503 });

  try {
    const result = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Aero Website",
        allowed_mentions: { parse: [] },
        embeds: [{
          title: "New website enquiry",
          color: 0x075afa,
          fields: (Object.keys(limits) as Field[])
            .filter((key) => key !== "Message" && values[key])
            .map((key) => ({ name: key, value: values[key], inline: key !== "Email" })),
          description: values.Message,
          timestamp: new Date().toISOString(),
        }],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!result.ok) throw new Error("Delivery failed");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Enquiry could not be sent" }, { status: 502 });
  }
}
