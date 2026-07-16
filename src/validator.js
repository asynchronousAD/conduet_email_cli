const BANNED_SENTENCE_STARTS = ["furthermore", "additionally"];

function getSentences(text) {
  return text
    .replace(/\s+/g, " ")
    .match(/[^.!?]+[.!?]+|[^.!?]+$/g)
    ?.map((sentence) => sentence.trim())
    .filter(Boolean) ?? [];
}

function firstWord(sentence) {
  return sentence
    .replace(/^[^A-Za-z]+/, "")
    .split(/\s+/)[0]
    ?.toLowerCase()
    .replace(/[^a-z]/g, "");
}

function wordCount(sentence) {
  return sentence.match(/\b[\w'-]+\b/g)?.length ?? 0;
}

export function validateEmail(email) {
  const errors = [];
  const lowerEmail = email.toLowerCase();

  if (email.includes("—")) {
    errors.push("Contains an em dash.");
  }

  if (/\bfantastic\b/i.test(email)) {
    errors.push('Contains the banned word "fantastic".');
  }

  const exclamationCount = (email.match(/!/g) ?? []).length;
  if (exclamationCount > 1) {
    errors.push("Contains more than one exclamation mark.");
  }

  const sentences = getSentences(email);
  let previousStart = null;

  for (const sentence of sentences) {
    const start = firstWord(sentence);

    if (BANNED_SENTENCE_STARTS.includes(start)) {
      errors.push(`Sentence starts with banned word "${start}".`);
    }

    if (previousStart && start === previousStart) {
      errors.push(`Consecutive sentences start with "${start}".`);
    }

    if (wordCount(sentence) > 30) {
      errors.push(`Sentence exceeds 30 words: "${sentence}"`);
    }

    previousStart = start;
  }

  if (lowerEmail.includes("furthermore")) {
    errors.push('Contains "Furthermore".');
  }

  if (lowerEmail.includes("additionally")) {
    errors.push('Contains "Additionally".');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}