import crypto from "crypto";
import { promisify } from "util";
import { SECRET } from "./env";

const pbkdf2 = promisify(crypto.pbkdf2);
const ITERATIONS = 220_000;
const KEY_LENGTH = 64;
const NEW_HASH_PREFIX = "pbkdf2-sha512";

export const hashPassword = async (password: string): Promise<string> => {
  // Setiap akun memakai salt acak sendiri; nilai inilah yang disimpan di database.
  const salt = crypto.randomBytes(16);
  const hash = await pbkdf2(password, salt, ITERATIONS, KEY_LENGTH, "sha512");
  return `${NEW_HASH_PREFIX}$${ITERATIONS}$${salt.toString("hex")}$${hash.toString("hex")}`;
};

export const isLegacyPasswordHash = (storedHash: string): boolean => /^[0-9a-f]{128}$/i.test(storedHash);

export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length === 4 && parts[0] === NEW_HASH_PREFIX) {
    const [, iterations, saltHex, hashHex] = parts;
    if (iterations !== String(ITERATIONS) || !/^[0-9a-f]{32}$/i.test(saltHex) || !/^[0-9a-f]{128}$/i.test(hashHex)) {
      return false;
    }
    const expected = Buffer.from(hashHex, "hex");
    const actual = await pbkdf2(password, Buffer.from(saltHex, "hex"), ITERATIONS, KEY_LENGTH, "sha512");
    return crypto.timingSafeEqual(actual, expected);
  }

  if (isLegacyPasswordHash(storedHash)) {
    // Akun lama masih dapat login dengan format hash sebelum pembaruan ini.
    const expected = Buffer.from(storedHash, "hex");
    const actual = await pbkdf2(password, SECRET, 1000, KEY_LENGTH, "sha512");
    return crypto.timingSafeEqual(actual, expected);
  }

  return false;
};
