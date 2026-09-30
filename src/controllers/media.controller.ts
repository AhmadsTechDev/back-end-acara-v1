import { Response } from "express";
import { IReqUser } from "../types/auth";
import response from "../utils/response";
import uploader from "../utils/uploader";

export default {
  async single(req: IReqUser, res: Response) {
    if (!req.file) {
      return response.badRequest(res, "File tidak ditemukan");
    }

    try {
      const result = await uploader.uploadSingle(req.file);
      return response.success(res, result, "File berhasil diunggah");
    } catch (error) {
      return response.error(res, error, "File gagal diunggah");
    }
  },

  async multiple(req: IReqUser, res: Response) {
    const files = req.files;
    if (!Array.isArray(files) || files.length === 0) {
      return response.badRequest(res, "File tidak ditemukan");
    }

    try {
      const results = await uploader.uploadMultiple(files);
      return response.success(res, results, "File berhasil diunggah");
    } catch (error) {
      return response.error(res, error, "File gagal diunggah");
    }
  },

  async remove(req: IReqUser, res: Response) {
    const { fileUrl } = req.body ?? {};

    if (typeof fileUrl !== "string" || !fileUrl.trim()) {
      return response.badRequest(res, "URL file wajib diisi");
    }

    try {
      const result = await uploader.remove(fileUrl.trim());
      const message =
        result.result === "not found"
          ? "File sudah tidak tersedia"
          : "File berhasil dihapus";

      return response.success(res, result, message);
    } catch (error) {
      return response.badRequest(res, "URL file Cloudinary tidak valid");
    }
  },
};