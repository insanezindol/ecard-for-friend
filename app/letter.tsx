import { sizeOf } from "./letter-size";
import css from "./letter.module.css";
export type LetterText = { message: string; sender: string };
export function Letter({
  text,
  focusable = false,
  className = "",
}: {
  text: LetterText;
  focusable?: boolean;
  className?: string;
}) {
  return (
    <div
      className={css.letter + " " + className}
      data-size={sizeOf(text.message)}
      // focusable so keyboard users can scroll a long letter
      {...(focusable ? { tabIndex: 0, role: "document" } : {})}
    >
      <p>{text.message}</p>
      {text.sender && <strong>From. {text.sender}</strong>}
    </div>
  );
}
