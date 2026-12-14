import { randomBytes } from "node:crypto";
import { cards } from "../../catalog";
import { hash, rpc, readCard } from "../../card-server";
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return reply({}, 415);
  const input = await req.json().catch(() => null);
  if (!input) return reply({}, 400);
  try {
    const {
      token,
      receipt,
      action,
      design,
      sender,
      recipient,
      message,
      music,
      hours,
      cap,
    } = input;
    if (action === "open" || action === "info") {
      if (
        typeof token !== "string" ||
        !/^[\w-]{32}$/.test(token) ||
        typeof receipt !== "string" ||
        !/^[-\da-f]{36}$/.test(receipt)
      )
        return reply({ error: "expired" }, 400);
      return reply(await readCard(token, receipt, action === "open"));
    }
    const valid = (v: unknown, n: number) =>
      typeof v === "string" && Array.from(v).length <= n && !v.includes("\0");
    if (
      action !== "create" ||
      !valid(sender, 20) ||
      !valid(recipient, 20) ||
      !valid(message, 500) ||
      !message.trim() ||
      !Number.isInteger(design) ||
      design < 0 ||
      design >= cards.length ||
      typeof music !== "boolean" ||
      ![1, 3, 6, 12, 24].includes(hours) ||
      (cap !== null && (!Number.isInteger(cap) || cap < 1 || cap > 100))
    )
      return reply({ error: "invalid" }, 400);
    const id = randomBytes(24).toString("base64url");
    const ip =
      req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-forwarded-for") ||
      "local";
    const expires = await rpc("issue_card", {
      t: hash(id),
      d: design,
      s: sender,
      r: recipient,
      m: message,
      b: music,
      h: hours,
      n: cap,
      a: hash(process.env.SUPABASE_SECRET_KEY + ip),
    });
    return expires
      ? reply({ token: id, expires })
      : reply({ error: "limit" }, 429);
  } catch {
    return reply({ error: "server" }, 503);
  }
}
