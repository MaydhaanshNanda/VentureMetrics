export interface InputValidationResult {
  valid: boolean;
  reason?: string;
}

const DEFAULT_REJECTION =
  "Please enter a real startup pitch describing what you're building, who it's for, or how it works. Repetitive or non-meaningful text cannot be evaluated.";

const KEYBOARD_MASH_SEQUENCES = [
  'asdfg',
  'sdfgh',
  'dfghj',
  'fghjk',
  'ghjkl',
  'qwerty',
  'wertyu',
  'ertyui',
  'zxcvb',
  'xcvbn',
  'mnbvc',
  'lkjhg',
  'poiuyt',
];

const PROFANITY_TERMS = new Set([
  // English
  'fuck',
  'fucking',
  'fucked',
  'fucker',
  'shit',
  'bullshit',
  'bitch',
  'asshole',
  'bastard',
  'cunt',
  'dick',
  'pussy',
  'whore',
  'slut',
  'motherfucker',
  'mf',
  'stfu',
  'retard',
  'faggot',
  'nigger',
  'nigga',
  // Hindi / Hinglish
  'madarchod',
  'mc',
  'behenchod',
  'bc',
  'bhenchod',
  'chutiya',
  'chutiye',
  'chut',
  'lund',
  'gaand',
  'gand',
  'gandu',
  'harami',
  'kamina',
  'kamine',
  'randi',
  'bhosdike',
  'bhosdi',
  'bsdk',
  'lauda',
  'loda',
  'bkl',
  'tatti',
  'bakchodi',
  'bakchod',
  'jhatu',
]);

function isKeyboardMash(word: string): boolean {
  if (/(.)\1{3,}/.test(word)) return true;
  return KEYBOARD_MASH_SEQUENCES.some((seq) => word.includes(seq));
}

export function validateStartupInput(
  name: string,
  description: string
): InputValidationResult {
  const trimmedName = (name ?? '').trim();
  const trimmedDesc = (description ?? '').trim();

  if (trimmedName.length < 2) {
    return {
      valid: false,
      reason: 'Please enter a startup name (at least 2 characters).',
    };
  }

  if (trimmedDesc.length < 25) {
    return {
      valid: false,
      reason:
        'Please provide a startup description of at least 25 characters explaining what you are building.',
    };
  }

  // Name-level profanity or repeated character spam
  const nameLower = trimmedName.toLowerCase();
  const nameTokens = nameLower.match(/[a-z]{2,}/g) ?? [];
  if (
    isKeyboardMash(nameLower.replace(/\s+/g, '')) ||
    nameTokens.some((tok) => PROFANITY_TERMS.has(tok))
  ) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  // Tokenize description into lowercase alphabetic words
  const words = trimmedDesc.toLowerCase().match(/[a-z]{2,}/g) ?? [];
  const totalWords = words.length;

  if (totalWords < 6) {
    return {
      valid: false,
      reason: DEFAULT_REJECTION,
    };
  }

  const freq = new Map<string, number>();
  let vowellessCount = 0;
  let mashCount = 0;
  let profanityCount = 0;

  for (const word of words) {
    freq.set(word, (freq.get(word) ?? 0) + 1);

    if (!/[aeiouy]/.test(word)) {
      vowellessCount++;
    }
    if (isKeyboardMash(word)) {
      mashCount++;
    }
    if (PROFANITY_TERMS.has(word)) {
      profanityCount++;
    }
  }

  const uniqueWords = freq.size;
  if (uniqueWords < 5) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  if (uniqueWords / totalWords < 0.45) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  let maxFreq = 0;
  for (const count of freq.values()) {
    if (count > maxFreq) maxFreq = count;
  }
  if (maxFreq / totalWords > 0.35) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  if (vowellessCount / totalWords > 0.4) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  if (mashCount >= 2 || mashCount / totalWords > 0.2) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  if (profanityCount >= 1) {
    return { valid: false, reason: DEFAULT_REJECTION };
  }

  return { valid: true };
}
