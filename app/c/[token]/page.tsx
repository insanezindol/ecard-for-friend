import { Viewer } from "../../viewer";
export const metadata = {
  title: "당신에게 카드가 도착했어요 · Dearly",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return <Viewer token={(await params).token} />;
}
