"use client";
import { useEffect, useRef, useState } from "react";
import type { Entry, SceneProps } from ".";
import { rng, pick } from "../rand";
import { Letter } from "../letter";
import { clearedRatio } from "./shell/scratch";
import css from "./c63.module.css";

const results = [
  "한 번 더 꽝!",
  "꽝! 다음 생에 도전하세요",
  "아깝다! 0등 당첨",
  "축 당첨! 상품: 없음",
  "꽝… 대신 편지 당첨",
  "꽝! 그래도 넌 내 1등",
];
const foils = [
  ["#d9dde3", "#9aa3ad"],
  ["#e3dccb", "#aa9f86"],
  ["#d6dbe8", "#8d97b3"],
];

function Scene({ card, active, letter, seed, rare, interactive }: SceneProps) {
  const open = active && !!letter;
  const [scratched, finish] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const r = rng(seed);
  const result = rare ? "진짜 당첨! 1등: 평생 우정 이용권" : pick(r, card.phrases ?? results);
  const serial = String(Math.floor(r() * 1e6)).padStart(6, "0");
  const foil = rare ? ["#ffe9a6", "#d9a531"] : pick(r, foils);
  const covered = open && interactive && !scratched;

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    // 1x backing store: cheap to read back when measuring how much is scratched
    c.width = c.clientWidth;
    c.height = c.clientHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return finish(true);
    const paint = ctx.createLinearGradient(0, 0, c.width, c.height);
    paint.addColorStop(0, foil[0]);
    paint.addColorStop(1, foil[1]);
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, c.width, c.height);
    const dots = rng(seed + 1);
    ctx.fillStyle = "#ffffff66";
    for (let i = 0; i < 90; i++)
      ctx.fillRect(dots() * c.width, dots() * c.height, 2, 2);
    ctx.fillStyle = "#4a5058";
    ctx.textAlign = "center";
    ctx.font = `700 ${c.width / 13}px sans-serif`;
    ctx.fillText("여기를 긁어 보세요", c.width / 2, c.height / 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [covered]);

  function rub(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget,
      ctx = c.getContext("2d");
    if (!ctx || !last.current) return;
    const box = c.getBoundingClientRect();
    const x = e.clientX - box.left,
      y = e.clientY - box.top;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = c.width / 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...last.current);
    ctx.lineTo(x, y);
    ctx.stroke();
    last.current = [x, y];
  }
  function lift(e: React.PointerEvent<HTMLCanvasElement>) {
    last.current = null;
    const c = e.currentTarget,
      ctx = c.getContext("2d");
    if (
      ctx &&
      clearedRatio(ctx.getImageData(0, 0, c.width, c.height).data) > 0.5
    )
      finish(true);
  }

  return (
    <div
      data-card={card.id}
      className={[css.ticket, open && css.open, rare && css.rare]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={css.head} aria-hidden>
        <b>★ 인생 역전 복권 ★</b>
        <i>No. {serial}</i>
      </div>
      <div className={css.zone}>
        {open ? (
          <>
            <strong className={css.result}>{result}</strong>
            <div className={css.note}>
              <Letter text={letter} focusable={interactive} />
            </div>
          </>
        ) : (
          <span className={css.sealed} aria-hidden>
            긁으면 인생이 바뀝니다
          </span>
        )}
        {covered && (
          <canvas
            ref={canvas}
            className={css.foil}
            aria-hidden
            onPointerDown={(e) => {
              // capture keeps the stroke going outside the foil and stops the page scrolling with it
              e.currentTarget.setPointerCapture(e.pointerId);
              const box = e.currentTarget.getBoundingClientRect();
              last.current = [e.clientX - box.left, e.clientY - box.top];
              rub(e);
            }}
            onPointerMove={rub}
            onPointerUp={lift}
            onPointerCancel={lift}
          />
        )}
      </div>
      <div className={css.foot}>
        {covered ? (
          <button
            type="button"
            className={css.all}
            onClick={() => finish(true)}
          >
            한 번에 긁기
          </button>
        ) : (
          <span aria-hidden>당첨 확률 100%의 꽝</span>
        )}
      </div>
    </div>
  );
}
export default {
  Scene,
  label: "복권 긁기",
  stage: "radial-gradient(circle, #c34300, #741237)",
} satisfies Entry;
