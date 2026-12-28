"use client";
import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, MailOpen } from "lucide-react";
import { cards, actions, type Design } from "./catalog";
import { Art, Effects } from "./art";
import { scenes } from "./cards";
const openLabel: Record<number, string> = {
  12: "나비 날리기",
  28: "오로라 깨우기",
  37: "로켓 발사",
  49: "등불 띄우기",
  54: "박쥐 깨우기",
  56: "첫눈 내리기",
  30: "무대 열기",
};
export type Letter = {
  design: number;
  recipient: string;
  sender: string;
  message: string;
  music: boolean;
  remaining?: number | null;
};
export async function request(data: object) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    const value = await res.json();
    return value && (res.ok || value.error) ? value : { error: "server" };
  } catch {
    return { error: "server" };
  } finally {
    clearTimeout(timer);
  }
}
function play(ctx: AudioContext, id: number) {
  const notes = [
    [0, 4, 7, 12, 7, 4, 9, 12],
    [0, 2, 4, 7, 9, 7, 4, 2],
    [7, 7, 9, 7, 12, 11, 7, 4],
  ][id === 30 ? 2 : id % 2];
  const style = cards[id].style;
  const arcade = style === "chase" || style === "game" || style === "buffer";
  const riff =
    id >= 60
      ? [7, 6, 5, 1, 0, -4, -7, -12]
      : style === "ink"
        ? [0, 2, 4, 7, 9, 12, 9, 7]
        : style === "sky"
          ? [0, 7, 12, 16, 19, 16, 11, 7]
          : notes;
  for (let i = 0; i < (id >= 60 ? 8 : 24); i++) {
    const osc = ctx.createOscillator(),
      env = ctx.createGain(),
      t = ctx.currentTime + i * (0.24 + (id % 4) * 0.035);
    osc.type = arcade
      ? "square"
      : style === "disc" || style === "ink"
        ? "triangle"
        : "sine";
    osc.frequency.value =
      294 * 2 ** ((riff[i % 8] + (id % 5) + (i >= 16 ? 5 : 0)) / 12);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(arcade ? 0.018 : 0.065, t + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    osc.connect(env).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 1.4);
  }
}
export function Viewer({
  token,
  initial,
  receipt,
  preview,
  designs = cards,
}: {
  designs?: Design[];
  token?: string;
  initial?: Letter;
  receipt?: string;
  preview?: Letter;
}) {
  const [data, set] = useState<Letter | undefined>(preview ?? initial),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [count, run] = useState(0),
    [tries, dodge] = useState(0),
    [seed, roll] = useState(0),
    [sound, mute] = useState(preview?.music ?? initial?.music ?? false);
  const audio = useRef<AudioContext | null>(null);
  function stop() {
    void audio.current?.close();
    audio.current = null;
  }
  useEffect(() => stop, []);
  const c = data && designs[data.design];
  const entry = c && scenes[c.id];
  async function open() {
    if (!c || !data || busy) return;
    if (
      c.style === "chase" &&
      !count &&
      tries < 2 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      dodge(tries + 1);
      return;
    }
    wait(true);
    stop();
    try {
      if (sound) audio.current = new AudioContext();
    } catch {
      mute(false);
    }
    const result =
      preview || count
        ? data
        : await request({ token, action: "open", receipt });
    wait(false);
    if (result.error || typeof result.message !== "string") {
      fail(result.error || "server");
      stop();
      return;
    }
    set(result);
    fail("");
    roll(Math.floor(Math.random() * 2 ** 32));
    run((v) => v + 1);
    if (audio.current) {
      try {
        play(audio.current, c.id);
      } catch {
        stop();
        mute(false);
      }
    }
  }
  if (error && !(error === "server" && data))
    return (
      <main className="center">
        <h2>
          {error === "spent"
            ? "열람 횟수를 모두 사용했어요"
            : error === "expired"
              ? "만료되었거나 없는 카드예요"
              : "카드를 불러오지 못했어요"}
        </h2>
        {error === "server" && (
          <button onClick={() => location.reload()}>다시 시도</button>
        )}
        <a href="/">카드 만들기</a>
      </main>
    );
  if (!data || !c)
    return (
      <main className="center">
        이 카드를 표시할 수 없어요. <a href="/">홈으로</a>
      </main>
    );
  return (
    <section
      className={count ? "viewer opened" : "viewer"}
      data-style={c.style}
      style={entry && ({ "--stage": entry.stage } as React.CSSProperties)}
    >
      {count > 0 && !entry && <Effects key={"fx" + count} card={c} />}
      <button
        className="audio"
        aria-label="음악"
        aria-pressed={sound}
        onClick={() => {
          if (sound) stop();
          else if (count) {
            try {
              play((audio.current = new AudioContext()), c.id);
            } catch {
              return;
            }
          }
          mute(!sound);
        }}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
      <small>{preview ? "미리보기" : "Dearly"}</small>
      <h2>
        {data.recipient ? data.recipient + "님에게" : "당신에게"} 도착한 카드
      </h2>
      <div className="show" key={count}>
        <Art
          card={c}
          active={!!count}
          letter={
            count ? { message: data.message, sender: data.sender } : undefined
          }
          seed={seed}
          interactive
        />
      </div>
      {count ? (
        <article key={"letter" + count} className={entry ? "actions" : ""}>
          {!entry && <p>{data.message}</p>}
          {!entry && data.sender && <strong>From. {data.sender}</strong>}
          <footer>
            <button onClick={open}>
              <RotateCcw size={16} /> 다시 보기
            </button>
            {!preview && <a href="/">나도 카드 만들기</a>}
          </footer>
        </article>
      ) : (
        <>
          <form
            className="unseal"
            action="/read"
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              void open();
            }}
          >
            <input type="hidden" name="token" value={token ?? ""} />
            <input type="hidden" name="receipt" value={receipt ?? ""} />
            <button
              type="submit"
              className={"primary escape" + tries}
              disabled={busy}
            >
              <MailOpen size={19} />
              {busy
                ? "열고 있어요…"
                : tries === 1
                  ? "여기지롱!"
                  : tries === 2
                    ? "진짜 열기"
                    : (c.label ??
                      entry?.label ??
                      openLabel[c.id] ??
                      actions[c.style])}
            </button>
          </form>
          {data.remaining != null && (
            <p>
              앞으로 {data.remaining}번 열 수 있어요. 새로고침 후 다시 열면 1회
              차감돼요.
            </p>
          )}
          {error && (
            <>
              <p role="alert">새로고침하지 말고 같은 버튼을 다시 눌러주세요.</p>
              <form className="unseal" method="post" action="/read">
                <input type="hidden" name="token" value={token} />
                <input type="hidden" name="receipt" value={receipt} />
                <button disabled={busy}>애니메이션 없이 편지만 읽기</button>
              </form>
            </>
          )}
        </>
      )}
    </section>
  );
}
