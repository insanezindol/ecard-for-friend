import type { CSSProperties } from "react";
import type { Entry, SceneProps } from ".";
import { rng, pick } from "../rand";
import { Popup } from "./shell/popup";
import css from "./c57.module.css";

const palettes = [
  ["#ffd25e", "#ff6b6b", "#7fe3ff", "#ffffff"],
  ["#ffe9a8", "#ffb347", "#fff7df", "#ffd25e"],
  ["#ff8fc7", "#a78bfa", "#7ff0c6", "#ffe066"],
];
const vars = (v: Record<string, string | number>) => v as CSSProperties;
// tier i: 0 is the bottom tier of the paper tree
const tiers = [0, 1, 2, 3].map((i) => ({
  base: 104 - i * 21,
  half: 54 - i * 12,
  top: 104 - i * 21 - 36,
}));

function Scene(p: SceneProps) {
  const r = rng(p.seed);
  const colors = pick(r, palettes);
  const order = pick(r, ["up", "down", "mixed"] as const);
  const bulbs = tiers.flatMap((t, i) => {
    const count = 4 - Math.floor(i / 2);
    return Array.from({ length: count }, (_, j) => {
      const span = t.half * 1.5;
      return {
        x: 100 - span / 2 + (span * (j + 0.2 + r() * 0.6)) / count,
        y: t.base - 5 - r() * 9,
        tier: i,
        color: pick(r, colors),
      };
    });
  });
  const rank = bulbs.map((b, i) =>
    order === "up" ? i : order === "down" ? bulbs.length - 1 - i : r(),
  );
  const sorted = [...rank].sort((a, b) => a - b);
  const snow = Array.from({ length: 16 }, () => ({
    left: r() * 100,
    size: 0.8 + r() * 1.6,
    delay: -r() * 9,
    time: 6 + r() * 6,
  }));
  return (
    <Popup
      {...p}
      cover={
        <div className={css.cover}>
          <svg viewBox="0 0 100 100" className={css.mark}>
            <path d="M50 12 72 44H60L80 72H20L40 44H28Z" />
            <rect x="45" y="72" width="10" height="12" />
          </svg>
          <b>Merry Christmas</b>
          <span>{p.card.name}</span>
        </div>
      }
    >
      <div className={css.night}>
        {snow.map((s, i) => (
          <i
            key={i}
            style={vars({
              left: s.left + "%",
              width: s.size + "cqw",
              animationDelay: s.delay + "s",
              animationDuration: s.time + "s",
            })}
          />
        ))}
        <svg
          viewBox="0 0 200 120"
          preserveAspectRatio="xMidYMax meet"
          className={css.tree}
        >
          <ellipse cx="100" cy="116" rx="120" ry="12" fill="#f4f8ff" />
          <rect x="94" y="100" width="12" height="13" fill="#6b4226" />
          {tiers.map((t, i) => (
            <path
              key={i}
              className={css.tier}
              style={vars({ "--d": 0.7 + i * 0.16 + "s" })}
              d={`M100 ${t.top}L${100 + t.half} ${t.base}H${100 - t.half}Z`}
              fill={["#145c44", "#1b7352", "#238a60", "#2fa372"][i]}
            />
          ))}
          {bulbs.map((b, i) => (
            <circle
              key={i}
              className={css.bulb}
              cx={b.x}
              cy={b.y}
              r="3"
              fill={b.color}
              style={vars({
                "--d": 1.5 + sorted.indexOf(rank[i]) * 0.11 + "s",
                color: b.color,
              })}
            />
          ))}
          <path
            className={css.star}
            d="M100 2l3.4 7.4 8 .9-6 5.4 1.7 7.9-7.1-4-7.1 4 1.7-7.9-6-5.4 8-.9Z"
            fill={p.rare ? "#fff3c4" : "#ffd25e"}
          />
        </svg>
      </div>
    </Popup>
  );
}
export default {
  Scene,
  label: "트리에 불 켜기",
  stage: "radial-gradient(ellipse at 50% 20%, #1d5a48, #0b2b2a 60%, #061717)",
} satisfies Entry;
