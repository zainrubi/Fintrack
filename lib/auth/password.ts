import crypto from 'node:crypto';

/**
 * Derives a cryptographically secure password hash using Node.js native scrypt.
 * Format: $scrypt$N=16384,r=8,p=1$<saltHex>$<derivedKeyHex>
 * Guaranteed length > 100 characters (satisfies the >= 60 chars database invariant).
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const N = 16384;
  const r = 8;
  const p = 1;
  const keyLen = 64;

  return new Promise<string>((resolve, reject) => {
    crypto.scrypt(password, salt, keyLen, { N, r, p }, (err, derivedKey) => {
      if (err) return reject(err);
      const hash = `$scrypt$N=${N},r=${r},p=${p}$${salt}$${derivedKey.toString('hex')}`;
      resolve(hash);
    });
  });
}

/**
 * Verifies a plain text password against a stored hash using constant-time comparison.
 */
export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!password || !storedHash || typeof password !== 'string' || typeof storedHash !== 'string') {
    return false;
  }

  if (!storedHash.startsWith('$scrypt$')) {
    // If legacy or unsupported hash format, fail safely
    return false;
  }

  try {
    const parts = storedHash.split('$');
    // Format: ["", "scrypt", "N=16384,r=8,p=1", "<saltHex>", "<keyHex>"]
    if (parts.length !== 5) return false;

    const params = parts[2];
    const salt = parts[3];
    const originalKeyHex = parts[4];

    let N = 16384;
    let r = 8;
    let p = 1;

    for (const param of params.split(',')) {
      const [k, v] = param.split('=');
      if (k === 'N') N = parseInt(v, 10);
      if (k === 'r') r = parseInt(v, 10);
      if (k === 'p') p = parseInt(v, 10);
    }

    const keyLen = Buffer.from(originalKeyHex, 'hex').length;

    return new Promise<boolean>((resolve) => {
      crypto.scrypt(password, salt, keyLen, { N, r, p }, (err, derivedKey) => {
        if (err) return resolve(false);

        const originalKey = Buffer.from(originalKeyHex, 'hex');
        if (originalKey.length !== derivedKey.length) {
          return resolve(false);
        }

        const isMatch = crypto.timingSafeEqual(originalKey, derivedKey);
        resolve(isMatch);
      });
    });
  } catch {
    return false;
  }
}
