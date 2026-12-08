"use client";
import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, RotateCcw, MailOpen } from "lucide-react";
import { cards, labels } from "./catalog";
import { Art } from "./art";
export type Letter = {
  design: number;
  recipient: string;
  sender: string;
  message: string;
  music: boolean;
  remaining?: number | null;
};
export async function request(data: object) {
  try {
    const res = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch {
    return { error: "server" };
  }
}
function play(ctx: AudioContext, id: number) {
  const notes = [
    [0, 4, 7, 12, 7, 4, 9, 12],
    [0, 2, 4, 7, 9, 7, 4, 2],
    [7, 7, 9, 7, 12, 11, 7, 4],
  ][id === 30 ? 2 : id % 2];
  for (let i = 0; i < 32; i++) {
    const osc = ctx.createOscillator(),
      env = ctx.createGain(),
      t = ctx.currentTime + i * (0.24 + (id % 4) * 0.035);
    osc.frequency.value =
      294 * 2 ** ((notes[i % 8] + (id % 5) + (i >= 16 ? 5 : 0)) / 12);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.065, t + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    osc.connect(env).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 1.4);
  }
}
export function Viewer({
  token,
  preview,
}: {
  token?: string;
  preview?: Letter;
}) {
  const [data, set] = useState<Letter | undefined>(preview),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [count, run] = useState(0),
    [sound, mute] = useState(preview?.music ?? false);
  const receipt = useRef(""),
    audio = useRef<AudioContext | null>(null);
  function stop() {
    void audio.current?.close();
    audio.current = null;
  }
  useEffect(() => {
    if (token) {
      receipt.current = crypto.randomUUID();
      request({ token, receipt: receipt.current, action: "info" }).then((v) => {
        if (v.error) fail(v.error);
        else {
          set(v);
          mute(v.music);
        }
      });
    }
    return stop;
  }, [token]);
  const c = data && cards[data.design];
  async function open() {
    if (!c || busy) return;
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
        : await request({ token, action: "open", receipt: receipt.current });
    wait(false);
    if (result.error) {
      fail(result.error);
      stop();
      return;
    }
    set(result);
    fail("");
    run((v) => v + 1);
    if (audio.current) play(audio.current, c.id);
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
    return <main className="center">카드를 준비하고 있어요…</main>;
  return (
    <section className="viewer">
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
        <Art card={c} active={!!count} />
      </div>
      {count ? (
        <article key={"letter" + count}>
          <p>{data.message}</p>
          {data.sender && <strong>From. {data.sender}</strong>}
          <footer>
            <button onClick={open}>
              <RotateCcw size={16} /> 다시 보기
            </button>
            {!preview && <a href="/">나도 카드 만들기</a>}
          </footer>
        </article>
      ) : (
        <>
          <button className="primary" disabled={busy} onClick={open}>
            <MailOpen size={19} />
            {busy ? "열고 있어요…" : labels[c.mode]}
          </button>
          {data.remaining != null && (
            <p>
              앞으로 {data.remaining}번 열 수 있어요. 새로고침 후 다시 열면 1회
              차감돼요.
            </p>
          )}
          {error && <p role="alert">연결을 확인하고 다시 눌러주세요.</p>}
        </>
      )}
    </section>
  );
}
