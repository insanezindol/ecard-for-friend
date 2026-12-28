"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  Copy,
  Share2,
  X,
  Play,
  PenLine,
} from "lucide-react";
import { groups, cards as defaults, Design } from "./catalog";
import { apply } from "./designs";
import { Art } from "./art";
import { scenes } from "./cards";
import { Viewer, request } from "./viewer";
const seasonal = [0, 1, 2, 2, 8, 3, 3, 3, 9, 10, 4, 11];
const stage = (c: Design) =>
  scenes[c.id] && ({ "--stage": scenes[c.id]!.stage } as React.CSSProperties);
const trim = (s: string, n: number) => Array.from(s).slice(0, n).join("");
export function Home({ rows }: { rows: unknown }) {
  const {
    all: cards,
    gallery,
    featured,
  } = useMemo(() => apply(defaults, rows), [rows]);
  const [group, filter] = useState("전체"),
    [offset, slide] = useState(0),
    [season, change] = useState(11),
    [card, choose] = useState<Design>(),
    [preview, show] = useState(false);
  const [recipient, to] = useState(""),
    [sender, from] = useState(""),
    [message, write] = useState(""),
    [music, sound] = useState(true),
    [hours, time] = useState(24),
    [cap, limit] = useState(""),
    [custom, number] = useState("2");
  const [busy, wait] = useState(false),
    [notice, say] = useState(""),
    [url, link] = useState(""),
    [expires, date] = useState("");
  const [visible, expand] = useState(12);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    change(seasonal[new Date().getMonth()]);
  }, []);
  // featured cards chosen in the database win; otherwise the seasonal default
  const picks = (
    featured.length
      ? featured
      : Array.from(new Set([season * 5, 60, 34, 10, 30, 25])).filter((i) =>
          gallery.includes(cards[i]),
        )
  ).slice(0, 4);
  const hero = cards[picks[offset % picks.length] ?? gallery[0]?.id ?? 0];
  const list =
    group === "전체"
      ? [
          ...picks.map((i) => cards[i]),
          ...gallery.filter((c) => !picks.includes(c.id)),
        ]
      : gallery.filter((c) => c.group === group);
  function edit(c: Design) {
    choose(c);
    show(false);
    say("");
    if (modal.current) {
      if (modal.current.showModal) modal.current.showModal();
      else modal.current.setAttribute("open", "");
      modal.current.scrollTop = 0;
    }
  }
  function close() {
    if (busy) return;
    if (modal.current?.close) modal.current.close();
    else modal.current?.removeAttribute("open");
    choose(undefined);
    if (url) {
      write("");
      to("");
      from("");
      link("");
    }
  }
  const letter = { design: card?.id ?? 0, sender, recipient, message, music };
  async function save() {
    wait(true);
    say("");
    const res = await request({
      ...letter,
      hours,
      cap: cap ? Number(cap === "custom" ? custom : cap) : null,
      action: "create",
    });
    wait(false);
    if (!res.token) {
      say(
        res.error === "limit"
          ? "생성 한도에 도달했어요. 한 시간 후 다시 시도해주세요."
          : "저장에 실패했어요. 연결과 입력 내용을 확인해주세요.",
      );
      return;
    }
    if (modal.current) modal.current.scrollTop = 0;
    link(location.origin + "/c/" + res.token);
    date(new Date(res.expires).toLocaleString("ko-KR"));
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      say("링크를 복사했어요.");
    } catch {
      say("위 링크를 선택해서 복사해주세요.");
    }
  }
  return (
    <>
      <header>
        <a href="/" className="logo">
          <Mail />
          Dearly
        </a>
        <button
          onClick={() => document.getElementById("gallery")?.scrollIntoView()}
        >
          <PenLine size={16} /> 카드 만들기
        </button>
      </header>
      <main className="home">
        <section className="hero" data-style={hero.style} style={stage(hero)}>
          <div className="intro">
            <small>✦　DEARLY CARD STUDIO</small>
            <h1>
              마음을 펼쳐 <br />
              보내세요.
            </h1>
            <p>친구가 열어보는 순간, 작은 세상이 펼쳐져요.</p>
            <a className="primary" href="#gallery">
              카드 고르기 <ArrowRight size={18} />
            </a>
          </div>
          <button
            className="featured"
            key={hero.id}
            onClick={() => edit(hero)}
            aria-label={hero.name}
          >
            <Art
              card={hero}
              active
              letter={{
                message: "오늘도 고마워. 늘 네 편이야.",
                sender: "Dearly",
              }}
            />
          </button>
          <div className="carousel">
            <button
              aria-label="이전"
              onClick={() =>
                slide((offset + picks.length - 1) % (picks.length || 1))
              }
            >
              <ChevronLeft />
            </button>
            {hero.name}
            <button
              aria-label="다음"
              onClick={() => slide((offset + 1) % (picks.length || 1))}
            >
              <ChevronRight />
            </button>
          </div>
        </section>
        <section id="gallery">
          <h2>
            카드 둘러보기 <sup>{list.length}</sup>
          </h2>
          <nav>
            {["전체", groups[12], ...groups.slice(0, 12)].map((x) => (
              <button
                key={x}
                aria-pressed={group === x}
                onClick={() => {
                  filter(x);
                  expand(12);
                }}
              >
                {x}
              </button>
            ))}
          </nav>
          <div className="grid">
            {list.slice(0, visible).map((c) => (
              <button key={c.id} onClick={() => edit(c)}>
                <div className="thumb">
                  <Art card={c} />
                </div>
                <div className="caption">
                  {c.name}
                  <ArrowUpRight size={17} />
                </div>
                <span>{c.group}</span>
              </button>
            ))}
          </div>
          {visible < list.length && (
            <button className="more" onClick={() => expand((n) => n + 12)}>
              카드 더 보기 · {visible} / {list.length}
            </button>
          )}
        </section>
      </main>
      <dialog
        ref={modal}
        onCancel={(e) => {
          e.preventDefault();
          if (preview) show(false);
          else close();
        }}
      >
        <button
          className="exit"
          aria-label="닫기"
          disabled={busy}
          onClick={() => {
            if (preview) {
              show(false);
              if (modal.current) modal.current.scrollTop = 0;
            } else close();
          }}
        >
          <X />
        </button>
        {card &&
          (url ? (
            <div className="done">
              <Mail size={48} />
              <h2>카드가 완성됐어요!</h2>
              <p>
                {expires}까지 ·{" "}
                {cap
                  ? (cap === "custom" ? custom : cap) + "회"
                  : "횟수 제한 없음"}
              </p>
              <input
                readOnly
                value={url}
                onClick={(e) => e.currentTarget.select()}
              />
              <button className="primary" onClick={copy}>
                <Copy /> 링크 복사
              </button>
              <button
                onClick={async () => {
                  if (!navigator.share) return copy();
                  try {
                    await navigator.share({
                      title: "당신에게 도착한 카드",
                      url,
                    });
                  } catch (error) {
                    if (!(
                      error instanceof DOMException &&
                      error.name === "AbortError"
                    ))
                      await copy();
                  }
                }}
              >
                <Share2 /> 앱으로 공유
              </button>
              <p role="status">{notice}</p>
              <p>
                링크를 가진 누구나 볼 수 있어요. 창을 닫기 전에 복사해주세요.
              </p>
            </div>
          ) : preview ? (
            <Viewer
              designs={cards}
              preview={{
                ...letter,
                message: message || "여기에 작성한 메시지가 나타나요.",
              }}
            />
          ) : (
            <div className="editor">
              <aside data-style={card.style} style={stage(card)}>
                <Art
                  card={card}
                  active
                  letter={{
                    message: message || "여기에 편지가 나타나요.",
                    sender,
                  }}
                />
                <h2>{card.name}</h2>
                <button
                  onClick={() => {
                    show(true);
                    if (modal.current) modal.current.scrollTop = 0;
                  }}
                >
                  <Play size={16} /> 개봉 미리보기
                </button>
              </aside>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
              >
                <h2>카드 쓰기</h2>
                <fieldset disabled={busy}>
                  <div className="pair">
                    <label>
                      받는 사람
                      <input
                        value={recipient}
                        placeholder="이름 (선택)"
                        onChange={(e) => to(trim(e.target.value, 20))}
                      />
                    </label>
                    <label>
                      보내는 사람
                      <input
                        value={sender}
                        placeholder="이름 (선택)"
                        onChange={(e) => from(trim(e.target.value, 20))}
                      />
                    </label>
                  </div>
                  <label>
                    메시지 <output>{Array.from(message).length} / 500</output>
                    <textarea
                      required
                      placeholder="전하고 싶은 이야기를 적어주세요."
                      value={message}
                      onChange={(e) => write(trim(e.target.value, 500))}
                    />
                  </label>
                  <div className="pair">
                    <label>
                      유효기간
                      <select
                        value={hours}
                        onChange={(e) => time(+e.target.value)}
                      >
                        {[1, 3, 6, 12, 24].map((h) => (
                          <option value={h} key={h}>
                            {h}시간
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      열람 횟수
                      <select
                        value={cap}
                        onChange={(e) => limit(e.target.value)}
                      >
                        <option value="">무제한</option>
                        {[1, 3, 5, 10].map((n) => (
                          <option key={n} value={n}>
                            {n}회
                          </option>
                        ))}
                        <option value="custom">직접 입력</option>
                      </select>
                    </label>
                  </div>
                  {cap === "custom" && (
                    <input
                      aria-label="열람 횟수"
                      required
                      type="number"
                      min="1"
                      max="100"
                      value={custom}
                      onChange={(e) => number(e.target.value)}
                    />
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={music}
                      onChange={(e) => sound(e.target.checked)}
                    />{" "}
                    개봉 음악
                  </label>
                  {notice && <div role="alert">{notice}</div>}
                  <button className="primary" disabled={!message.trim()}>
                    {busy ? "저장 중…" : "공유 링크 만들기"} <ArrowRight />
                  </button>
                </fieldset>
              </form>
            </div>
          ))}
      </dialog>
    </>
  );
}
