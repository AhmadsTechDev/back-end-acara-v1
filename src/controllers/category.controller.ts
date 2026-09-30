import { Response } from "express";
import { FilterQuery, isValidObjectId } from "mongoose";
import CategoryModel, { Category, categoryDAO } from "../models/category.model";
import { IReqUser } from "../types/auth";
import { IPaginationQuery } from "../types/pagination";
import response from "../utils/response";
import uploader from "../utils/uploader";

export default {
  async create(req: IReqUser, res: Response) {
    try {
      const payload = await categoryDAO.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      const result = await CategoryModel.create(payload);
      return response.success(res, result, "Kategori berhasil dibuat");
    } catch (error) {
      return response.error(res, error, "Kategori gagal dibuat");
    }
  },

  async findAll(req: IReqUser, res: Response) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
      } = req.query as unknown as IPaginationQuery;
      const currentPage = Math.max(Number(page) || 1, 1);
      const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100 );
      const query: FilterQuery<Category> = {};

      if (typeof search === "string" && search.trim()) {
        const escapedSearch = search
          .trim()
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        query.name = { $regex: escapedSearch, $options: "i" };
      }

      const [result, total] = await Promise.all([
        CategoryModel.find(query)
          .skip((currentPage - 1) * pageSize)
          .limit(pageSize)
          .sort({ createdAt: -1 })
          .exec(),
        CategoryModel.countDocuments(query),
      ]);

      return response.pagination(
        res,
        result,
        {
          current: currentPage,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
        "Kategori berhasil diambil",
      );
    } catch (error) {
      return response.error(res, error, "Kategori gagal diambil");
    }
  },

  async findOne(req: IReqUser, res: Response) {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return response.badRequest(res, "ID kategori tidak valid");
      }

      const result = await CategoryModel.findById(id);
      if (!result) {
        return response.notFound(res, "Kategori tidak ditemukan");
      }

      return response.success(res, result, "Kategori berhasil diambil");
    } catch (error) {
      return response.error(res, error, "Kategori gagal diambil");
    }
  },

  async update(req: IReqUser, res: Response) {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return response.badRequest(res, "ID kategori tidak valid");
      }

      const payload = await categoryDAO.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      const previous = await CategoryModel.findById(id);
      if (!previous) {
        return response.notFound(res, "Kategori tidak ditemukan");
      }
      const result = await CategoryModel.findOneAndUpdate({ _id: id, icon: previous.icon }, payload, {
        new: true,
        runValidators: true,
      });

      if (!result) {
        return response.conflict(res, "Kategori berubah. Muat ulang halaman lalu coba lagi");
      }
      if (previous.icon && previous.icon !== result.icon) {
        try {
          const removal = await uploader.remove(previous.icon);
          if (removal.result !== "ok" && removal.result !== "not found") {
            console.error("Cloudinary gagal menghapus ikon kategori lama:", removal.result);
          }
        } catch (cleanupError) {
          console.error("Gagal menghapus ikon kategori lama:", cleanupError);
        }
      }

      return response.success(res, result, "Kategori berhasil diperbarui");
    } catch (error) {
      return response.error(res, error, "Kategori gagal diperbarui");
    }
  },

  async remove(req: IReqUser, res: Response) {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return response.badRequest(res, "ID kategori tidak valid");
      }

      const category = await CategoryModel.findById(id);
      if (!category) {
        return response.notFound(res, "Kategori tidak ditemukan");
      }

      if (category.icon) {
        const removal = await uploader.remove(category.icon);
        if (removal.result !== "ok" && removal.result !== "not found") {
          throw new Error(`Cloudinary gagal menghapus ikon: ${removal.result}`);
        }
      }

      const result = await CategoryModel.findByIdAndDelete(id);
      if (!result) {
        return response.notFound(res, "Kategori tidak ditemukan");
      }

      return response.success(res, result, "Kategori berhasil dihapus");
    } catch (error) {
      return response.error(res, error, "Kategori gagal dihapus");
    }
  },
};
