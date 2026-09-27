import { Response } from "express";
import { IReqUser } from "../types/auth";
import { sendResponse } from "../utils/response";
import uploader from "../utils/uploader";

export default {
  async single(req: IReqUser, res: Response) {
    if (!req.file) {
      return sendResponse(res, 400, "File tidak ditemukan");
    }

    try {
      const result = await uploader.uploadSingle(req.file);
      return sendResponse(res, 200, "File berhasil diunggah", result);
    } catch (error) {
      console.error("Gagal mengunggah file:", error);
      return sendResponse(res, 500, "File gagal diunggah");
    }
  },

  async multiple(req: IReqUser, res: Response) {
    const files = req.files;
    if (!Array.isArray(files) || files.length === 0) {
      return sendResponse(res, 400, "File tidak ditemukan");
    }

    try {
      const results = await uploader.uploadMultiple(files);
      return sendResponse(res, 200, "File berhasil diunggah", results);
    } catch (error) {
      console.error("Gagal mengunggah beberapa file:", error);
      return sendResponse(res, 500, "File gagal diunggah");
    }
  },

  async remove(req: IReqUser, res: Response) {
    const { fileUrl } = req.body ?? {};

    if (typeof fileUrl !== "string" || !fileUrl.trim()) {
      return sendResponse(res, 400, "URL file wajib diisi");
    }

    try {
      const result = await uploader.remove(fileUrl.trim());
      if (result.result === "not found") {
        return sendResponse(res, 404, "File tidak ditemukan");
      }

      return sendResponse(res, 200, "File berhasil dihapus", result);
    } catch (error) {
      console.error("Gagal menghapus file:", error);
      return sendResponse(res, 400, "URL file Cloudinary tidak valid");
    }
  },
};