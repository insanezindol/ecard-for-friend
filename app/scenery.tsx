export function Scenery({ id }: { id: number }) {
  const season = Math.floor(id / 5);
  const snow = season === 11 || season === 5;
  const stage = season === 6 || season === 7;
  const water = season === 3;
  const fall = season === 4 || season === 9;
  return (
    <svg viewBox="0 0 360 180" className="scenery" aria-hidden>
      {stage ? (
        <>
          <path
            fill="#87182d"
            d="M0 0Q180 70 360 0V180H320L335 98Q300 90 290 24Q180 75 70 24Q60 90 25 98L40 180H0Z"
          />
          <path
            d="M0 0Q180 80 360 0M0 97L35 102M325 102L360 97"
            fill="none"
            stroke="#ffcf71"
            strokeWidth="6"
          />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              transform={
                "translate(" +
                (30 + i * 25) +
                " " +
                (12 + Math.sin((i * Math.PI) / 12) * 27) +
                ")"
              }
              d="M-9 0L0 19L9 0"
              fill={["#ffe6a2", "#70bec5", "#ff9279"][i % 3]}
            />
          ))}
        </>
      ) : (
        <>
          <circle cx={id % 2 ? 290 : 70} cy="60" r="27" fill="#ffdf96" />
          <path
            fill={
              snow
                ? "#a4c6ce"
                : water
                  ? "#43bbcc"
                  : fall
                    ? "#cd7844"
                    : "#486d61"
            }
            d="M0 80Q80 73 170 130Q280 60 360 92V180H0Z"
          />
          {!water &&
            Array.from({ length: 9 }, (_, i) => {
              const x = i * 40 + 20,
                h = 38 + ((i * 23 + id * 17) % 60);
              return (
                <g key={i} transform={"translate(" + x + " 153)"}>
                  <path d="M0 0v-42" stroke="#733d29" strokeWidth="6" />
                  {snow ? (
                    <path
                      d={`M0 -${h}l-23 49h10l-16 25h58l-16 -25h10Z`}
                      fill={i % 2 ? "#175749" : "#318071"}
                      stroke="#f7faf0"
                      strokeWidth="3"
                    />
                  ) : (
                    <ellipse
                      cy={-h * 0.55}
                      rx={15 + (i % 3) * 5}
                      ry={h * 0.45}
                      fill={
                        (fall
                          ? ["#e28a3f", "#fac65a", "#b14331"]
                          : season === 2
                            ? ["#ffabb2", "#ffe6de", "#ed849f"]
                            : ["#306453", "#678d60", "#274d4a"])[i % 3]
                      }
                    />
                  )}
                </g>
              );
            })}
          <path
            d="M0 123Q85 108 184 144T360 121V180H0Z"
            fill={water ? "#72e0de" : snow ? "#fffaf0" : "#ecd08d"}
          />
          <path
            d="M0 135Q140 180 244 143T360 150V180H0Z"
            fill={water ? "#4594c0" : snow ? "#cee3ef" : "#c59657"}
          />
        </>
      )}
    </svg>
  );
}
