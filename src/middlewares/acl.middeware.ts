import { Response, NextFunction } from "express";
import { IReqUser } from "../types/auth";
import { sendResponse } from "../utils/response";

export default (roles: string[]) => {
  return (req: IReqUser, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role || !roles.includes(role)) {
      return sendResponse(res, 403, "Akses ditolak");
    }

    next();
  };
};