/* Parse and normalize verse references consistently in both site and admin. */
(() => {
  "use strict";

  function parse(reference) {
    const text = String(reference ?? "").trim()
      .replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 0x660))
      .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 0x6f0))
      .replace(/[\u200e\u200f\u061c]/g, "");
    // A range is not a single verse number.
    if (/\d\s*[-–—]\s*\d+\s*$/.test(text)) return null;

    const match = text.match(/^(.+?)(?:\s*[:：،,؛;–—-]\s*|\s+|(?=[(\[]))(?:(?:رقم\s+)?(?:الآية|الاية|آية|اية)\s*[:：]?\s*)?[(\[]?\s*(\d+)\s*[)\]]?$/u);
    if (!match) return null;

    const surah = match[1].trim();
    const verse_number = Number(match[2]);
    if (!/\p{L}/u.test(surah) || !Number.isSafeInteger(verse_number) || verse_number < 1) return null;
    return { surah, verse_number };
  }

  // Remove an extra automatic verse 1 only if an actual verse number
  // already appears before it. Never remove a standalone genuine verse 1.
  function cleanDuplicateOne(reference) {
    let text = String(reference ?? "").trim();
    const oneSuffix = /[\s:：،,؛;–—\-]+(?:رقم\s+)?(?:ال[اآ]ي[ةه]|[اآ]ي[ةه])\s*[:：]?\s*[(\[]?\s*[1١۱]\s*[)\]]?\s*[.،؛:]*$/u;
    while (true) {
      const match = text.match(oneSuffix);
      if (!match) break;
      const preceding = text.slice(0, match.index).trim();
      if (!/[0-9٠-٩۰-۹]/u.test(preceding)) break;
      text = preceding;
    }
    return text;
  }

  function normalize(surah, verse_number) {
    let name = cleanDuplicateOne(surah);
    let number = Number(verse_number);
    // Old admin versions stored an unrecognized complete reference in
    // 'surah' and automatically inserted 1 into 'verse_number'.
    // Recover only when the old fallback value is present and the embedded
    // reference is parseable; valid standalone verse 1 remains unchanged.
    while (number === 1 && name) {
      const embedded = parse(name);
      if (!embedded || embedded.surah === name) break;
      name = embedded.surah;
      number = embedded.verse_number;
    }
    return { surah: name, verse_number: Number.isSafeInteger(number) && number > 0 ? number : null };
  }

  function parseInput(reference) {
    const parsed = parse(reference);
    if (!parsed) return null;
    const normalized = normalize(parsed.surah, parsed.verse_number);
    // Prevent an ambiguous or duplicated verse number from being stored in
    // the surah field again.
    if (/\d\s*$/.test(normalized.surah)) return null;
    return normalized;
  }

  function format(surah, verse_number, separator = "، ") {
    const normalized = normalize(surah, verse_number);
    // A legacy full reference may contain punctuation or formatting which
    // the strict input parser cannot understand. Do not append a fallback 1
    // when the original reference already includes a number.
    if (normalized.verse_number === 1 && /[0-9٠-٩۰-۹]/u.test(normalized.surah)) {
      return cleanDuplicateOne(normalized.surah);
    }
    return cleanDuplicateOne([normalized.surah, normalized.verse_number ? "الآية " + normalized.verse_number : ""]
      .filter(Boolean).join(separator));
  }

  window.VerseReference = Object.freeze({ parse: parseInput, format, cleanDuplicateOne });
})();
