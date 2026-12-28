import { randomUUID } from "node:crypto";
import { readCard, listDesigns } from "../../card-server";
import { cards } from "../../catalog";
import { apply } from "../../designs";
import { Viewer } from "../../viewer";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "당신에게 카드가 도착했어요 · Dearly",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const receipt = randomUUID();
  const info = await readCard(token, receipt, false).catch(() => ({
    error: "server",
  }));
  if (info.error || !cards[info.design]) {
    const expired = info.error === "expired",
      spent = info.error === "spent";
    return (
      <main className="center">
        <h2>
          {spent
            ? "열람 횟수를 모두 사용했어요"
            : expired
              ? "만료되었거나 없는 카드예요"
              : "카드에 연결하지 못했어요"}
        </h2>
        {!expired && !spent && (
          <>
            <p>아직 열람 횟수는 차감되지 않았어요.</p>
            <a className="primary" href={"/c/" + encodeURIComponent(token)}>
              다시 시도
            </a>
          </>
        )}
        <a href="/">카드 만들기</a>
      </main>
    );
  }
  const { design, recipient, music, remaining } = info;
  return (
    <Viewer
      designs={apply(cards, await listDesigns()).all}
      key={receipt}
      token={token}
      receipt={receipt}
      initial={{ design, recipient, music, remaining, sender: "", message: "" }}
    />
  );
}
