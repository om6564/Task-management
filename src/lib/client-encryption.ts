import CryptoJS from "crypto-js";

const DEFAULT_KEY = "0123456789abcdef0123456789abcdef";

export function getClientEncryptionKey() {
  return process.env.NEXT_PUBLIC_ENCRYPTION_KEY || DEFAULT_KEY;
}

export function encryptClient(text: string): string {
  if (!text) return text;
  const key = getClientEncryptionKey();
  return CryptoJS.AES.encrypt(text, key).toString();
}

export function decryptClient(ciphertext: string): string {
  if (!ciphertext) return ciphertext;
  try {
    const key = getClientEncryptionKey();
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    return originalText || ciphertext; // Fallback to raw text if decryption fails
  } catch (e) {
    console.error("Decryption error", e);
    return ciphertext;
  }
}
