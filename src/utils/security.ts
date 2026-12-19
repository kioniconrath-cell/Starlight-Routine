// Secure client-side PBKDF2-SHA256 hashing & kid-appropriate passcode checks
// Plaintext parental passcodes are NEVER stored in localStorage or Firestore.

const BLOCKED_SUBSTRINGS = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'damn',
  'crap',
  'dick',
  'cock',
  'pussy',
  'cunt',
  'whore',
  'slut',
  'nigger',
  'faggot',
  'retard',
  'kill',
  'porn',
  'sex',
  'nude',
  'penis',
  'vagina',
];

const PASSCODE_REGEX = /^[a-zA-Z0-9\-_!@#$%^&* ]+$/;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/[^0-9a-f]/gi, '');
  const len = Math.floor(clean.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || !a.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function validatePasscode(raw: string): { ok: boolean; error?: string } {
  const code = raw.trim();
  if (code.length < 4) {
    return { ok: false, error: 'Please use at least 4 letters or numbers.' };
  }
  if (code.length > 24) {
    return { ok: false, error: 'Please keep your passcode under 24 characters.' };
  }
  if (!PASSCODE_REGEX.test(code)) {
    return { ok: false, error: 'Use only letters, numbers, or basic symbols (- _ ! @ #).' };
  }
  const lowered = code.toLowerCase().replace(/[^a-z]/g, '');
  if (BLOCKED_SUBSTRINGS.some((bad) => lowered.includes(bad))) {
    return { ok: false, error: 'Please pick a family-friendly passcode.' };
  }
  return { ok: true };
}

export function scorePasswordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;

  if (score <= 1) return { label: 'Weak — add more length or mix letters & numbers', score, color: '#ff9494' };
  if (score <= 3) return { label: 'Fair — try adding a number or symbol', score, color: '#ffc060' };
  return { label: 'Strong password', score, color: '#6ff0b4' };
}

export async function hashPasscode(
  passcode: string,
  existingSaltHex?: string
): Promise<{ hashHex: string; saltHex: string }> {
  const clean = passcode.trim();
  const saltBytes = existingSaltHex
    ? hexToBytes(existingSaltHex)
    : crypto.getRandomValues(new Uint8Array(16));
  const saltHex = bytesToHex(saltBytes);

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw',
      enc.encode(clean),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes as unknown as BufferSource,
        iterations: 100000,
        hash: 'SHA-256',
      },
      baseKey,
      256
    );
    return { hashHex: bytesToHex(new Uint8Array(derived)), saltHex };
  }

  // Fallback non-subtle deterministic mixing (only for legacy non-HTTPS contexts)
  let h1 = 0x811c9dc5;
  const combined = `${saltHex}:${clean}`;
  for (let i = 0; i < combined.length; i++) {
    h1 ^= combined.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return { hashHex: (h1 >>> 0).toString(16).padStart(8, '0'), saltHex };
}

export async function verifyPasscode(
  attempt: string,
  storedHashHex: string,
  storedSaltHex: string
): Promise<boolean> {
  if (!storedHashHex || !storedSaltHex) return false;
  const { hashHex } = await hashPasscode(attempt, storedSaltHex);
  return timingSafeEqualHex(hashHex, storedHashHex);
}

const FAIL_KEY = 'starlight_lock_attempts_v1';

interface AttemptRecord {
  fails: number;
  lockedUntil: number;
}

export function getLockoutRemainingSec(): number {
  try {
    const raw = localStorage.getItem(FAIL_KEY);
    if (!raw) return 0;
    const rec = JSON.parse(raw) as AttemptRecord;
    const diff = rec.lockedUntil - Date.now();
    return diff > 0 ? Math.ceil(diff / 1000) : 0;
  } catch {
    return 0;
  }
}

export function recordLockFailure(): { fails: number; lockoutSec: number } {
  try {
    const raw = localStorage.getItem(FAIL_KEY);
    const prev: AttemptRecord = raw ? (JSON.parse(raw) as AttemptRecord) : { fails: 0, lockedUntil: 0 };
    const fails = prev.fails + 1;
    let lockedUntil = 0;
    if (fails >= 5) {
      // Escalating calm cooldown: 30s, 60s, 120s
      const waitMs = Math.min(180000, 30000 * Math.pow(2, Math.max(0, fails - 5)));
      lockedUntil = Date.now() + waitMs;
    }
    localStorage.setItem(FAIL_KEY, JSON.stringify({ fails, lockedUntil }));
    return { fails, lockoutSec: lockedUntil ? Math.ceil((lockedUntil - Date.now()) / 1000) : 0 };
  } catch {
    return { fails: 1, lockoutSec: 0 };
  }
}

export function clearLockFailures(): void {
  try {
    localStorage.removeItem(FAIL_KEY);
  } catch {
    // ignore
  }
}
