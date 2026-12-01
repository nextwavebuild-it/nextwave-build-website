import "server-only";

import { createHash, scrypt, timingSafeEqual } from "node:crypto";

function safeCompare(first: string, second: string): boolean {
  const firstHash = createHash("sha256").update(first).digest();

  const secondHash = createHash("sha256").update(second).digest();

  return timingSafeEqual(firstHash, secondHash);
}

function derivePasswordHash(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey);
    });
  });
}

export async function verifyWebinarCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  const configuredEmail = process.env.WEBINAR_ADMIN_EMAIL;

  const configuredHash = process.env.WEBINAR_ADMIN_PASSWORD_HASH;

  if (
    !configuredEmail ||
    !configuredHash ||
    !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(configuredHash)
  ) {
    throw new Error("Webinar authentication configuration is invalid.");
  }

  if (email.length > 254 || password.length > 256 || !password) {
    return false;
  }

  const [salt, storedHash] = configuredHash.split(":");

  const emailMatches = safeCompare(
    email.trim().toLowerCase(),
    configuredEmail.trim().toLowerCase(),
  );

  const suppliedHash = await derivePasswordHash(password, salt);

  const expectedHash = Buffer.from(storedHash, "hex");

  const passwordMatches = timingSafeEqual(suppliedHash, expectedHash);

  return emailMatches && passwordMatches;
}
