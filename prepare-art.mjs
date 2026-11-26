import { mkdirSync, readFileSync, copyFileSync, existsSync } from "node:fs";
mkdirSync("public/art", { recursive: true });
for (const [char] of readFileSync("app/catalog.ts", "utf8").matchAll(
  /\p{Extended_Pictographic}/gu,
)) {
  const code = char.codePointAt(0).toString(16);
  const file = "node_modules/@lobehub/fluent-emoji-3d/assets/" + code;
  copyFileSync(
    existsSync(file + ".webp") ? file + ".webp" : file + "-fe0f.webp",
    "public/art/" + code + ".webp",
  );
}
