// Kept apart from letter.tsx so node --test can import it without JSX.
export const sizeOf = (message: string) => {
  const n = Array.from(message).length;
  return n <= 80 ? "short" : n <= 250 ? "mid" : "long";
};
