import { Response } from "express";

type FieldErrors = Record<string, string>;
type Pagination = {
  current: number;
  total: number;
  totalPages: number;
};

const send = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown = null,
  errors?: FieldErrors,
  pagination?: Pagination
) => res.status(statusCode).json({ message, data, errors, pagination });

export default {
  success(res: Response, data: unknown = null, message = "Berhasil") {
    return send(res, 200, message, data);
  },

  accepted(res: Response, data: unknown = null, message = "Permintaan diterima") {
    return send(res, 202, message, data);
  },

  badRequest(res: Response, message = "Permintaan tidak valid", errors?: FieldErrors) {
    return send(res, 400, message, null, errors);
  },

  unauthorized(res: Response, message = "Akses tidak sah") {
    return send(res, 401, message);
  },

  forbidden(res: Response, message = "Akses ditolak") {
    return send(res, 403, message);
  },

  notFound(res: Response, message = "Data tidak ditemukan") {
    return send(res, 404, message);
  },

  conflict(res: Response, message = "Data sudah tersedia", errors?: FieldErrors) {
    return send(res, 409, message, null, errors);
  },

  tooManyRequests(res: Response, message = "Terlalu banyak permintaan") {
    return send(res, 429, message);
  },

  error(res: Response, error: unknown, message = "Terjadi kesalahan pada server") {
    console.error(message, error);
    return send(res, 500, message);
  },

  pagination(
    res: Response,
    data: unknown,
    pagination: Pagination,
    message = "Berhasil mengambil data"
  ) {
    return send(res, 200, message, data, undefined, pagination);
  },
};
