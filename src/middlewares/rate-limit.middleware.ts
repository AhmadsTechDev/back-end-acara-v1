import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import response from "../utils/response";

const createAuthLimiter = (windowMs: number, limit: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) =>
      response.tooManyRequests(res, "Terlalu banyak percobaan. Silakan coba lagi nanti."),
  });

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  // NextAuth memanggil API dari server, sehingga rate limit berbasis IP dapat dipakai bersama semua pengguna.
  keyGenerator: (req) => {
    const identifier = req.body?.identifier;
    return typeof identifier === "string" && identifier.trim()
      ? `login:${identifier.trim().toLowerCase()}`
      : `login:${ipKeyGenerator(req.ip || "unknown")}`;
  },
  skipSuccessfulRequests: true,
  handler: (_req, res) =>
    response.tooManyRequests(res, "Terlalu banyak percobaan. Silakan coba lagi nanti."),
});

export const registerLimiter = createAuthLimiter(60 * 60 * 1000, 5);
export const resendActivationLimiter = createAuthLimiter(15 * 60 * 1000, 5);
export const activationLimiter = createAuthLimiter(15 * 60 * 1000, 20);
