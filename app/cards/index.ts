import type { ReactNode } from "react";
import type { Design } from "../catalog";
import type { LetterText } from "../letter";

export type SceneProps = {
  card: Design;
  active: boolean; // opened
  letter?: LetterText; // absent: cover only (thumbnail)
  seed: number;
  rare: boolean;
  interactive: boolean; // true only in the recipient viewer and the open preview
};
export type Entry = { Scene: (p: SceneProps) => ReactNode; label: string };
// Cards listed here render the new way; the rest still use the old Art path.
export const scenes: Partial<Record<number, Entry>> = {};
