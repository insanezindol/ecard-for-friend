import { readCard } from "../card-server";
// Native form fallback for browsers that cannot hydrate the animated viewer.
export async function POST(req: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy":
      "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex",
  };
  const form = await req.formData().catch(() => null);
  const card = await readCard(
    String(form?.get("token")),
    String(form?.get("receipt")),
    true,
  ).catch(() => ({ error: "server" }));
  const escape = (v: string) =>
    v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const body = card.error
    ? card.error === "spent"
      ? "열람 횟수를 모두 사용했어요."
      : card.error === "expired"
        ? "만료되었거나 없는 카드예요."
        : "연결이 지연되고 있어요. 뒤로 돌아가 같은 화면에서 다시 열어주세요."
    : escape(card.message) +
      (card.sender ? "\n\nFrom. " + escape(card.sender) : "");
  return new Response(
    `<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dearly</title><style>body{margin:0;padding:8vh 6vw;background:#123c35;color:#16382f}main{margin:auto;max-width:32rem;background:#fff9ee;padding:1.6rem;border-radius:16px;font:18px/1.9 serif;overflow-wrap:anywhere}p{white-space:pre-wrap}a{color:inherit}</style><main><b>Dearly</b><p>${body}</p><a href="/">나도 카드 만들기</a></main></html>`,
    { headers },
  );
}
