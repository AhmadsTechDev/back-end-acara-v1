import { rateLimit } from "express-rate-limit";
import { sendResponse } from "../utils/response";

const createAuthLimiter = (windowMs: number, limit: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) =>
      sendResponse(res, 429, "Terlalu banyak percobaan. Silakan coba lagi nanti."),
  });

export const loginLimiter = createAuthLimiter(15 * 60 * 1000, 10);
export const registerLimiter = createAuthLimiter(60 * 60 * 1000, 5);
export const resendActivationLimiter = createAuthLimiter(15 * 60 * 1000, 5);
export const activationLimiter = createAuthLimiter(15 * 60 * 1000, 20);
