import { Response } from "express";
import { FilterQuery, isValidObjectId } from "mongoose";
import EventModel, {
  Event,
  eventDAO,
  eventUpdateDAO,
} from "../models/event.model";
import { IReqUser } from "../types/auth";
import { IPaginationQuery } from "../types/pagination";
import response from "../utils/response";

export default {
  async create(req: IReqUser, res: Response) {
    try {
      const payload = await eventDAO.validate(
        { ...req.body, createdBy: req.user?.id },
        { abortEarly: false, stripUnknown: true },
      );
      const result = await EventModel.create(payload);
      return response.success(res, result, "Event berhasil dibuat");
    } catch (error) {
      return response.error(res, error, "Event gagal dibuat");
    }
  },

  async findAll(req: IReqUser, res: Response) {
    try {
      const { page = 1, limit = 10, search } =
        req.query as unknown as IPaginationQuery;
      const currentPage = Math.max(Number(page) || 1, 1);
      const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);
      const query: FilterQuery<Event> = {};

      if (typeof search === "string" && search.trim()) {
        query.$text = { $search: search.trim() };
      }

      const [result, total] = await Promise.all([
        EventModel.find(query)
          .populate("category", "name")
          .populate("createdBy", "fullName username")
          .skip((currentPage - 1) * pageSize)
          .limit(pageSize)
          .sort({ createdAt: -1 })
          .exec(),
        EventModel.countDocuments(query),
      ]);

      return response.pagination(
        res,
        result,
        {
          current: currentPage,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
        "Event berhasil diambil",
      );
    } catch (error) {
      return response.error(res, error, "Event gagal diambil");
    }
  },

  async findOne(req: IReqUser, res: Response) {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return response.badRequest(res, "ID event tidak valid");
      }

      const result = await EventModel.findById(id)
        .populate("category", "name")
        .populate("createdBy", "fullName username");
      if (!result) {
        return response.notFound(res, "Event tidak ditemukan");
      }

      return response.success(res, result, "Event berhasil diambil");
    } catch (error) {
      return response.error(res, error, "Event gagal diambil");
    }
  },

  async update(req: IReqUser, res: Response) {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return response.badRequest(res, "ID event tidak valid");
      }

      const payload = await eventUpdateDAO.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      const result = await EventModel.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
      });
      if (!result) {
        return response.notFound(res, "Event tidak ditemukan");
      }

      return response.success(res, result, "Event berhasil diperbarui");
    } catch (error) {
      return response.error(res, error, "Event gagal diperbarui");
    }
  },

  async remove(req: IReqUser, res: Response) {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return response.badRequest(res, "ID event tidak valid");
      }

      const result = await EventModel.findByIdAndDelete(id);
      if (!result) {
        return response.notFound(res, "Event tidak ditemukan");
      }

      return response.success(res, result, "Event berhasil dihapus");
    } catch (error) {
      return response.error(res, error, "Event gagal dihapus");
    }
  },

  async findOneBySlug(req: IReqUser, res: Response) {
    try {
      const { slug } = req.params;
      const result = await EventModel.findOne({ slug })
        .populate("category", "name")
        .populate("createdBy", "fullName username");
      if (!result) {
        return response.notFound(res, "Event tidak ditemukan");
      }

      return response.success(res, result, "Event berhasil diambil");
    } catch (error) {
      return response.error(res, error, "Event gagal diambil");
    }
  },
};
