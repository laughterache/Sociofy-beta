// ═══════════════════════════════════════════════════════════
// Token Encryption Utility
// ═══════════════════════════════════════════════════════════

import crypto from 'crypto';

// Must be exactly 32 bytes (256 bits) for AES-256-CBC
// In production, this should come from process.env.ENCRYPTION_KEY
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.createHash('sha256').update(process.env.SUPABASE_URL || 'sociofy-default-key').digest('base64').substring(0, 32);
const ALGORITHM = 'aes-256-cbc';

export function encryptToken(text: string): { encrypted: string; iv: string } {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return { encrypted, iv: iv.toString('hex') };
}

export function decryptToken(encrypted: string, iv: string): string {
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), Buffer.from(iv, 'hex'));
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
