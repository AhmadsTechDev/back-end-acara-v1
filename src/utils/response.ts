import { Response } from "express";

// Semua respons API punya bentuk yang sama agar mudah dibaca frontend.
export const sendResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown = null,
  errors?: Record<string, string>
) => {
  return res.status(statusCode).json({ message, data, errors });
};
