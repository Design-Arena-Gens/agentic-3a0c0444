const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const ENGLISH_FREQUENCY: Record<string, number> = {
  e: 12.7,
  t: 9.1,
  a: 8.2,
  o: 7.5,
  i: 7.0,
  n: 6.7,
  s: 6.3,
  h: 6.1,
  r: 6.0,
  d: 4.3,
  l: 4.0,
  c: 2.8,
  u: 2.8,
  m: 2.4,
  w: 2.4,
  f: 2.2,
  g: 2.0,
  y: 2.0,
  p: 1.9,
  b: 1.5,
  v: 1.0,
  k: 0.8,
  j: 0.15,
  x: 0.15,
  q: 0.10,
  z: 0.07,
};

const PRINTABLE_REGEX = /^[\x20-\x7E\s]+$/;

export type AnalysisResult = {
  label: string;
  value: string | null;
  confidence: "high" | "medium" | "low";
  hint?: string;
};

export const canonicalize = (value: string) => value.trim();

const decodeToUtf8 = (bytes: Uint8Array) => {
  try {
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
};

export const tryBase64Decode = (value: string): string | null => {
  if (!/^[0-9a-zA-Z+/=_-]+$/.test(value) || value.length % 4 === 1) {
    return null;
  }

  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padding = normalized.length % 4;
    const padded =
      padding === 0 ? normalized : `${normalized}${"=".repeat(4 - padding)}`;
    if (typeof atob === "function") {
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }
      const decoded = decodeToUtf8(bytes);
      return decoded && PRINTABLE_REGEX.test(decoded) ? decoded : null;
    }

    // Node.js fallback
    const buffer = Buffer.from(padded, "base64");
    const decoded = buffer.toString("utf-8");
    return PRINTABLE_REGEX.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
};

export const tryHexDecode = (value: string): string | null => {
  const cleaned = value.replace(/[\s:,-]/g, "");
  if (!/^[0-9a-fA-F]+$/.test(cleaned) || cleaned.length % 2 !== 0) {
    return null;
  }

  try {
    const bytes = new Uint8Array(cleaned.length / 2);
    for (let index = 0; index < cleaned.length; index += 2) {
      const byte = parseInt(cleaned.slice(index, index + 2), 16);
      if (Number.isNaN(byte)) {
        return null;
      }
      bytes[index / 2] = byte;
    }
    const decoded = decodeToUtf8(bytes);
    return decoded && PRINTABLE_REGEX.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
};

export const applyRot13 = (value: string): string =>
  value.replace(/[a-zA-Z]/g, (char) => {
    const start = char <= "Z" ? 65 : 97;
    const code = char.charCodeAt(0) - start;
    return String.fromCharCode(start + ((code + 13) % 26));
  });

export const applyAtbash = (value: string): string =>
  value.replace(/[a-zA-Z]/g, (char) => {
    const isUpper = char <= "Z";
    const index = LETTERS.indexOf(char.toLowerCase());
    if (index === -1) {
      return char;
    }
    const mirrored = LETTERS[LETTERS.length - 1 - index];
    return isUpper ? mirrored.toUpperCase() : mirrored;
  });

export const tryUrlDecode = (value: string): string | null => {
  if (!/%[0-9a-fA-F]{2}/.test(value)) {
    return null;
  }

  try {
    const decoded = decodeURIComponent(value);
    return PRINTABLE_REGEX.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
};

const scoreEnglish = (value: string): number => {
  if (!value) return 0;
  const letters = value.match(/[a-z]/gi);
  if (!letters?.length) return 0;
  const counts: Record<string, number> = {};
  for (const char of letters) {
    const lower = char.toLowerCase();
    counts[lower] = (counts[lower] ?? 0) + 1;
  }

  const total = letters.length;
  let score = 0;
  for (const [letter, freq] of Object.entries(ENGLISH_FREQUENCY)) {
    const observed = (counts[letter] ?? 0) / total;
    score += Math.max(0, 1 - Math.abs(observed * 100 - freq) / freq);
  }

  const spaceRatio = (value.match(/\s/g) ?? []).length / value.length;
  score += Math.min(spaceRatio * 5, 1);

  return score;
};

const caesarShift = (value: string, shift: number): string =>
  value.replace(/[a-zA-Z]/g, (char) => {
    const isUpper = char <= "Z";
    const start = isUpper ? 65 : 97;
    const code = char.charCodeAt(0) - start;
    return String.fromCharCode(start + ((code + shift + 26) % 26));
  });

export const buildCaesarGuesses = (
  value: string,
  limit = 3,
): Array<{ shift: number; text: string; score: number }> => {
  const guesses: Array<{ shift: number; text: string; score: number }> = [];
  for (let shift = 1; shift < 26; shift += 1) {
    const text = caesarShift(value, shift);
    const score = scoreEnglish(text);
    guesses.push({ shift, text, score });
  }
  return guesses
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .filter((guess) => guess.score > 2);
};

export const summarizeComposition = (value: string) => {
  const length = value.length;
  const letters = (value.match(/[a-z]/gi) ?? []).length;
  const digits = (value.match(/[0-9]/g) ?? []).length;
  const symbols = length - letters - digits;
  const entropy =
    length === 0
      ? 0
      : Math.round(
          (Math.log2(
            (letters ? 26 : 0) + (digits ? 10 : 0) + (symbols ? 32 : 0),
          ) *
            length +
            Number.EPSILON) *
            10,
        ) / 10;

  return {
    length,
    letters,
    digits,
    symbols,
    entropy,
  };
};

export const analyzeValue = (raw: string): AnalysisResult[] => {
  const value = canonicalize(raw);
  const base64 = tryBase64Decode(value);
  const hex = tryHexDecode(value);
  const url = tryUrlDecode(value);
  const rot13 = applyRot13(value);
  const atbash = applyAtbash(value);
  const caesar = buildCaesarGuesses(value);

  const results: AnalysisResult[] = [
    {
      label: "Base64 Decode",
      value: base64,
      confidence: base64 ? "high" : "low",
      hint: base64 ? undefined : "Input does not resemble padded base64.",
    },
    {
      label: "Hex Decode",
      value: hex,
      confidence: hex ? "high" : "low",
      hint: hex ? undefined : "Not an even-length hexadecimal string.",
    },
    {
      label: "URL Decode",
      value: url,
      confidence: url ? "medium" : "low",
      hint: url ? undefined : "No percent-encoded sequences detected.",
    },
    {
      label: "ROT13",
      value: rot13,
      confidence: "medium",
    },
    {
      label: "Atbash",
      value: atbash,
      confidence: "medium",
    },
  ];

  if (caesar.length) {
    results.push({
      label: "Caesar Guesses",
      confidence: "medium",
      value: caesar
        .map((guess) => `Shift ${guess.shift}: ${guess.text}`)
        .join("\n"),
      hint: "Best scoring shifts shown first.",
    });
  }

  return results;
};
