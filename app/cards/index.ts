import type { ReactNode } from "react";
import type { Design } from "../catalog";
import type { LetterText } from "../letter";
import c55 from "./c55";
import c57 from "./c57";
import c63 from "./c63";

export type SceneProps = {
  card: Design;
  active: boolean; // opened
  letter?: LetterText; // absent: cover only (thumbnail)
  seed: number;
  rare: boolean;
  interactive: boolean; // true only in the recipient viewer and the open preview
};
export type Entry = {
  Scene: (p: SceneProps) => ReactNode;
  label: string;
  stage: string; // CSS background of the page around the card
};
// Cards listed here render the new way; the rest still use the old Art path.
export const scenes: Partial<Record<number, Entry>> = { 55: c55, 57: c57, 63: c63 };
