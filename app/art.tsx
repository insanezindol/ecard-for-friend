import type { Design } from "./catalog";
import { Paper } from "./paper";
import { scenes } from "./cards";
import { rareFor } from "./rand";
import type { LetterText } from "./letter";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const css = (v: Record<string, string | number>) => v as React.CSSProperties;
const palettes = [
  ["#ffd586", "#d95a43"],
  ["#ffcf86", "#c03e31"],
  ["#ffc5d4", "#ae2848"],
  ["#74e0db", "#08779a"],
  ["#ffc37c", "#b64825"],
  ["#c1e5ff", "#4167a1"],
  ["#ffbcde", "#ae3172"],
  ["#ffe16a", "#415ace"],
  ["#ffaaaa", "#a02046"],
  ["#fccc77", "#aa4b20"],
  ["#ff9b32", "#532289"],
  ["#ffc38a", "#a72334"],
  ["#ceff56", "#7343d5"],
];
function Blossom({ i }: { i: number }) {
  return (
    <svg viewBox="-50 -50 100 100" style={css({ "--i": i })}>
      {range(8).map((j) => (
        <ellipse
          key={j}
          cy="-22"
          rx="13"
          ry="23"
          transform={`rotate(${j * 45})`}
          fill="currentColor"
        />
      ))}
      <circle r="12" fill="#efad33" />
      <circle r="7" fill="#733c29" />
    </svg>
  );
}
function Panorama({ id }: { id: number }) {
  const winter = id === 57;
  return (
    <svg viewBox="0 0 400 250" className="panorama">
      <circle
        cx={id % 2 ? 112 : 285}
        cy="93"
        r={id === 45 ? 66 : 44}
        fill={id === 45 ? "#ffcf65" : "var(--red)"}
      />
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={`translate(${i % 2 ? 400 : 0},${i * 37}) scale(${i % 2 ? -1 : 1},1)`}
        >
          <path
            d="M0 148L40 124L60 131L113 75L150 99L176 83L225 139L258 146L295 121L314 129L400 88V260H0Z"
            fill={["#94ada4", "#517b71", "#173e41"][i]}
          />
          {winter && (
            <path
              d="M75 115L113 75L150 99L122 93L108 106L105 97Z"
              fill="white"
            />
          )}
        </g>
      ))}
      {range(9).map((i) => (
        <path
          key={i}
          d="M-7 0Q-2 -2 0 3Q2 -3 8 -3"
          fill="none"
          stroke="#483627"
          strokeWidth="1.5"
          transform={`translate(${175 + i * 11},${37 + ((i * 21) % 37)})`}
        />
      ))}
    </svg>
  );
}
function Night({ id }: { id: number }) {
  if (id === 28) return <div className="aurora" />;
  if (id === 54)
    return (
      <>
        <div className="moon" />
        {range(7).map((i) => (
          <div
            className="bat"
            key={i}
            style={css({
              "--i": i,
              left: ((i * 29) % 88) + "%",
              top: 12 + ((i * 17) % 51) + "%",
            })}
          />
        ))}
      </>
    );
  if (id === 49 || id === 56 || id === 12)
    return (
      <>
        {range(12).map((i) => (
          <div
            key={i}
            className={"floaty f" + id}
            style={css({
              "--i": i,
              left: ((i * 31) % 92) + "%",
              bottom: 8 + ((i * 19) % 60) + "%",
            })}
          >
            {id === 49 ? "" : id === 56 ? "❄" : "✿"}
          </div>
        ))}
      </>
    );
  if (id === 34 || id === 37)
    return (
      <>
        <div className="orbit" />
        <div className="orbit" />
        <div className="comet" />
      </>
    );
  return (
    <>
      {range(3).map((i) => (
        <div className="firework" key={i} />
      ))}
    </>
  );
}
function Scene({ card: c }: { card: Design }) {
  const icon = (
    <img
      className="motif"
      draggable={false}
      src={"/art/" + c.icon.codePointAt(0)!.toString(16) + ".webp"}
      alt=""
    />
  );
  const title = <strong>{c.name}</strong>;
  switch (c.style) {
    case "sky":
      return (
        <>
          <Night id={c.id} />
          {icon}
          {title}
        </>
      );
    case "ink":
      return (
        <>
          <Panorama id={c.id} />
          {title}
          <b>福</b>
          <div className="folds" />
          {icon}
        </>
      );
    case "disc":
      return (
        <>
          <div className="vinyl">
            <b>✦</b>
          </div>
          <div className="sleeve">
            <b>STEREO　 /　 {c.id + 1}</b>
            {icon}
            {title}
          </div>
        </>
      );
    case "photo":
      return (
        <>
          <div className="print">
            <div>
              <Panorama id={c.id} />
              {icon}
            </div>
            {title}
          </div>
          <div className="tape" />
        </>
      );
    case "mail":
      return (
        <>
          <div className="stationery">
            <i>Dear you,</i>
            {title}
            {icon}
          </div>
          <div className="pocket" />
          <b>♥</b>
        </>
      );
    case "pop":
      return (
        <>
          <div className="bang" />
          <b>
            {c.id === 18
              ? "FRESH!"
              : c.id === 51
                ? "BOO!"
                : c.id === 11
                  ? "BLOOM!"
                  : "POP!"}
          </b>
          {icon}
          <i>★</i>
          <i>✦</i>
        </>
      );
    case "globe":
      return (
        <>
          <div className="glass">
            {icon}
            {range(24).map((i) => (
              <i
                key={i}
                style={css({
                  left: ((i * 41) % 99) + "%",
                  top: ((i * 23) % 94) + "%",
                  animationDelay: -i * 0.31 + "s",
                })}
              />
            ))}
          </div>
          <strong>{c.name}</strong>
        </>
      );
    case "garden":
      return (
        <>
          {range(10).map((i) => (
            <Blossom i={i} key={i} />
          ))}
          <i>For you</i>
          {title}
        </>
      );
    case "sea":
      return (
        <>
          <b>
            DEEP
            <br />
            BLUE
          </b>
          {icon}
          {range(15).map((i) => (
            <i
              key={i}
              style={css({
                left: i * 7 + "%",
                bottom: ((i * 19) % 85) + "%",
                animationDelay: -i * 0.5 + "s",
              })}
            />
          ))}
          <div className="reef" />
        </>
      );
    case "game":
    case "chase":
      return (
        <>
          <b>1UP　 000{c.id}　　　 ♥ ♥ ♥</b>
          {icon}
          <strong>
            {c.id === 60 ? "CATCH ME!" : c.id === 35 ? "POWER UP" : "BOO!"}
          </strong>
          <div className="pixels" />
        </>
      );
    case "bill":
      return (
        <div className="slip">
          <b>친 구 상 점</b>
          <hr />내 얘기 들어준 값　 1,000원
          <br />내 드립에 웃은 값　 9,000원
          <hr />
          <strong>합계　치킨 한 마리</strong>
          <div />※ 결제는 마음으로만
        </div>
      );
    case "buffer":
      return (
        <div className="window">
          <b>friend.exe　　　　　　×</b>
          <strong>인내심 설치 중…</strong>
          <div />
          <i>99%　·　남은 시간 99년</i>
        </div>
      );
    case "lotto":
      return (
        <>
          <b>★　인생 역전　★</b>
          <strong>한 번 더 꽝!</strong>
          <i>당첨 확률 100%의 꽝</i>
        </>
      );
    case "award":
      return (
        <>
          <b>제 0001 호</b>
          <strong>귀찮아도 답장해 상</strong>
          <p>
            위 사람은 읽씹의 유혹을 이겨 내고
            <br />
            여기까지 눌렀으므로 이 상을 수여함.
          </p>
          <i>전국 친구 놀리기 협회</i>
        </>
      );
  }
}
export function Art({
  card,
  active = false,
  letter,
  seed = card.id,
  interactive = false,
}: {
  card: Design;
  active?: boolean;
  letter?: LetterText;
  seed?: number;
  interactive?: boolean;
}) {
  const entry = scenes[card.id];
  if (entry)
    return (
      <entry.Scene
        card={card}
        active={active}
        letter={letter}
        seed={seed}
        // only a real opening can be rare, or fixed-seed thumbnails would always be gold
        rare={rareFor(seed, interactive && active)}
        interactive={interactive}
      />
    );
  if (card.style === "paper") return <Paper card={card} active={active} />;
  const [sun, red] = palettes[Math.floor(card.id / 5)];
  return (
    <div
      aria-hidden="true"
      className={"canvas " + (active ? "playing" : "")}
      style={css({ "--sun": sun, "--red": red })}
    >
      <div data-id={card.id} className={"design " + card.style}>
        <Scene card={card} />
      </div>
    </div>
  );
}
export function Effects({ card }: { card: Design }) {
  const mark = {
    sky: card.id === 56 ? "❄" : card.id === 12 ? "❀" : "✦",
    garden: "❀",
    disc: "♪",
    sea: "○",
    globe: "❄",
    ink: "◆",
    game: "+1",
    bill: "₩",
    chase: "ㅋ",
    lotto: "꽝",
    award: "★",
    buffer: "99%",
    photo: "✧",
    pop: "★",
    mail: "♥",
    paper: "✦",
    popup: "✦",
  }[card.style];
  return (
    <div className={"effects fx-" + card.style} aria-hidden>
      {range(28).map((i) => (
        <i
          key={i}
          style={css({
            "--angle": i * 137 + "deg",
            "--delay": 0.2 + (i % 6) * 0.12 + "s",
            "--length": 28 + (i % 5) * 7 + "vmax",
          })}
        >
          {mark}
        </i>
      ))}
    </div>
  );
}
