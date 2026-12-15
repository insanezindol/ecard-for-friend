import {
  mkdirSync,
  readFileSync,
  copyFileSync,
  existsSync,
  readdirSync,
} from "node:fs";
mkdirSync("public/art", { recursive: true });
const cardDir = "app/cards";
const sources = [
  "app/catalog.ts",
  ...(existsSync(cardDir)
    ? readdirSync(cardDir)
        .filter((f) => f.endsWith(".tsx"))
        .map((f) => cardDir + "/" + f)
    : []),
];
for (const source of sources)
  for (const [char] of readFileSync(source, "utf8").matchAll(
    /\p{Extended_Pictographic}/gu,
  )) {
    const code = char.codePointAt(0).toString(16);
    const file = "node_modules/@lobehub/fluent-emoji-3d/assets/" + code;
    const found = [file + ".webp", file + "-fe0f.webp"].find(existsSync);
    // Text glyphs such as ★ have no artwork; skipping keeps postinstall from failing.
    if (found) copyFileSync(found, "public/art/" + code + ".webp");
  }
