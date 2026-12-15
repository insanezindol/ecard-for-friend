import type { ReactNode } from "react";
import type { SceneProps } from "..";
import { Letter } from "../../letter";
import css from "./globe.module.css";

// Snow globe: the orb shakes, then the glass grows to fill the card and the
// letter settles in the middle of the world inside it.
export function Globe({
  card,
  active,
  letter,
  rare,
  interactive,
  children,
  particles,
}: SceneProps & { children: ReactNode; particles: ReactNode }) {
  const open = active && !!letter;
  return (
    <div
      data-card={card.id}
      className={[css.globe, open && css.open, rare && css.rare]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={css.orb}>
        <div className={css.glass}>
          <div className={css.world} aria-hidden>
            {children}
          </div>
          <div className={css.flakes} aria-hidden>
            {particles}
          </div>
          {open && (
            <div className={css.note}>
              <Letter text={letter} focusable={interactive} />
            </div>
          )}
        </div>
        <div className={css.ring} aria-hidden />
      </div>
      <div className={css.base} aria-hidden>
        <span>{card.name}</span>
      </div>
      {rare && (
        <span className={css.badge} aria-hidden>
          ✦ 레어
        </span>
      )}
    </div>
  );
}
