import { Scenery } from "./scenery";
import type { Design } from "./catalog";
const colors = [
  "#223461",
  "#ac353f",
  "#cf6680",
  "#087b91",
  "#bc5730",
  "#344a7e",
  "#c3434c",
  "#6356b8",
  "#b43b64",
  "#9c532e",
  "#503370",
  "#126052",
];
function image(icon: string) {
  return "/art/" + icon.codePointAt(0)!.toString(16) + ".webp";
}
export function Paper({
  card: c,
  active = false,
}: {
  card: Design;
  active?: boolean;
}) {
  const g = Math.floor(c.id / 5);
  return (
    <div
      className={"art mode" + c.mode + (active ? " active" : "")}
      style={
        {
          "--color": colors[g],
          "--spin": (c.id % 5) * 12 - 14 + "deg",
        } as React.CSSProperties
      }
    >
      <div className="back">
        <div className="ring" />
        <b>
          {
            [
              "Happy New Year",
              "새해 복 많이 받으세요",
              "Hello Spring",
              "Summer Days",
              "Dear Autumn",
              "Winter Wishes",
              "Happy Birthday",
              "Dream Big",
              "사랑합니다",
              "풍성한 한가위",
              "Trick or Treat",
              "Merry Christmas",
            ][g]
          }
        </b>
        {Array.from({ length: 22 }, (_, i) => (
          <span
            key={i}
            style={{
              left: 3 + ((i * 31) % 94) + "%",
              top: 4 + ((i * 43) % 90) + "%",
              fontSize: ((i % 4) + 1) * 0.85 + "cqw",
              animationDelay: i * 0.13 + "s",
            }}
          >
            {i % 3 ? "•" : "✦"}
          </span>
        ))}
      </div>
      <div className="floor" />
      <Scenery id={c.id} />
      {[...c.accent, c.icon].map((x, i) => (
        <img
          key={i}
          className={"piece p" + i}
          src={image(x)}
          alt=""
          draggable={false}
        />
      ))}
      <div className="cover">
        <i>♥</i>
      </div>
      <div className="cover second" />
      {active &&
        Array.from({ length: 36 }, (_, i) => (
          <em
            key={i}
            style={
              {
                "--angle": 10 * i + "deg",
                "--dist": 35 + (i % 7) * 5 + "cqw",
                background: ["#ffce65", "#ff8585", "#fff", "#88d6cc"][i % 4],
                animationDelay: "." + (6 + (i % 4)) + "s",
              } as React.CSSProperties
            }
          />
        ))}
    </div>
  );
}
