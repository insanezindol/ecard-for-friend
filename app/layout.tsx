import "@fontsource/noto-sans-kr/400.css";
import "@fontsource/noto-serif-kr/700.css";
import "./style.css";
import "./forms.css";
export const metadata = {
  title: "Dearly — 마음을 담은 입체 카드",
  description: "카드를 열면 작은 세상이 펼쳐져요.",
  referrer: "no-referrer" as const,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
