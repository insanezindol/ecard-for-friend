import { createHash } from "node:crypto";
export const hash = (x: string) => createHash("sha256").update(x).digest("hex");
export async function rpc(name: string, args: object) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw Error();
  const res = await fetch(process.env.SUPABASE_URL + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
    },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error();
  return res.json();
}

export async function readCard(
  token: string,
  receipt: string,
  opening: boolean,
) {
  if (!/^[\w-]{32}$/.test(token) || !/^[-\da-f]{36}$/.test(receipt))
    return { error: "expired" };
  const card = await rpc("read_card", {
    t: hash(token),
    k: hash(receipt),
    opening,
  });
  if (card?.error) return { error: card.error };
  if (
    !Number.isInteger(card?.design) ||
    (opening && typeof card.message !== "string")
  )
    throw Error("Invalid card response");
  return card;
}

// Editable texts and order for the catalog. A GET so Next can cache it for five
// minutes; any failure (table missing, network) falls back to the code defaults.
export async function listDesigns(): Promise<unknown> {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return [];
  try {
    const res = await fetch(
      process.env.SUPABASE_URL +
        "/rest/v1/designs?select=id,name,sort,hidden,featured,label,phrases",
      {
        headers: {
          apikey: key,
          ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
        },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8000),
      },
    );
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}
