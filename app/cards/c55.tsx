import type { CSSProperties } from "react";
import type { Entry, SceneProps } from ".";
import { rng, pick } from "../rand";
import { Globe } from "./shell/globe";
import css from "./c55.module.css";

const skies = [
  "linear-gradient(#0b1d4a, #23508c 62%, #6fa3c7)",
  "linear-gradient(#2a1650, #6a3f8f 60%, #e0a3b4)",
  "linear-gradient(#062b38, #0f6a72 58%, #8fd3c4)",
];
const walls = ["#c9503f", "#e0a04a", "#5d8fb3", "#7a9a63", "#b86a96"];
const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Scene(p: SceneProps) {
  const r = rng(p.seed);
  const sky = pick(r, skies);
  const count = 3 + Math.floor(r() * 3);
  const slot = 260 / count;
  const houses = Array.from({ length: count }, (_, i) => ({
    x: 20 + slot * i + r() * (slot - 44),
    w: 34 + r() * 12,
    h: 22 + r() * 16,
    wall: pick(r, walls),
    lit: r(),
  }));
  const order = [...houses].sort((a, b) => a.lit - b.lit);
  const moon = 12 + r() * 70;
  const flakes = Array.from({ length: 34 }, () => ({
    left: r() * 100,
    size: 0.9 + r() * 1.8,
    delay: -r() * 10,
    time: 5 + r() * 7,
  }));
  return (
    <Globe
      {...p}
      particles={flakes.map((f, i) => (
        <i
          key={i}
          className={css.flake}
          style={vars({
            left: f.left + "%",
            width: f.size + "cqw",
            animationDelay: f.delay + "s",
            animationDuration: f.time + "s",
          })}
        />
      ))}
    >
      <div className={css.sky} style={{ background: sky }}>
        <b className={css.moon} style={{ left: moon + "%" }} />
        <svg viewBox="0 0 300 100" className={css.village}>
          <path d="M0 62Q70 38 150 60T300 52V100H0Z" fill="#dfeaf5" />
          {[18, 96, 171, 242, 286].map((x, i) => (
            <path
              key={i}
              d={`M${x} 66l-9 22h18Z M${x} 56l-7 16h14Z`}
              fill="#1f6b55"
              stroke="#f4f8ff"
              strokeWidth="1.5"
            />
          ))}
          {houses.map((h, i) => {
            const y = 88 - h.h;
            return (
              <g key={i}>
                <rect x={h.x} y={y} width={h.w} height={h.h} fill={h.wall} />
                <path
                  d={`M${h.x - 4} ${y}L${h.x + h.w / 2} ${y - 16}L${h.x + h.w + 4} ${y}Z`}
                  fill="#f4f8ff"
                />
                {[0.2, 0.6].map((f) => (
                  <rect
                    key={f}
                    className={css.window}
                    style={vars({ "--d": 2.2 + order.indexOf(h) * 0.3 + "s" })}
                    x={h.x + h.w * f}
                    y={y + h.h * 0.3}
                    width={h.w * 0.2}
                    height={h.h * 0.32}
                  />
                ))}
              </g>
            );
          })}
          <path d="M0 86Q150 76 300 88V100H0Z" fill="#fff" />
        </svg>
      </div>
    </Globe>
  );
}
export default {
  Scene,
  label: "유리구슬 흔들기",
  stage: "radial-gradient(ellipse at 50% 60%, #438398, #0a2847 68%, #081626)",
} satisfies Entry;
