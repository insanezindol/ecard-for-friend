import type { ReactNode } from "react";
import type { SceneProps } from "..";
import { Letter } from "../../letter";
import css from "./popup.module.css";

// Pop-up card: the cover lifts on its top hinge, the scene stands up in the
// upper half and the letter is written on the lower inside face.
export function Popup({
  card,
  active,
  letter,
  rare,
  interactive,
  cover,
  children,
}: SceneProps & { cover: ReactNode; children: ReactNode }) {
  const open = active && !!letter;
  return (
    <div
      data-card={card.id}
      className={[css.popup, open && css.open, rare && css.rare]
        .filter(Boolean)
        .join(" ")}
    >
      {open && (
        <div className={css.inside}>
          <div className={css.scene} aria-hidden>
            {children}
          </div>
          <div className={css.page}>
            <Letter text={letter} focusable={interactive} />
          </div>
        </div>
      )}
      <div className={css.cover} aria-hidden>
        {cover}
      </div>
      {rare && (
        <span className={css.badge} aria-hidden>
          ✦ 레어
        </span>
      )}
    </div>
  );
}
