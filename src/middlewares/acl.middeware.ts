import { Response, NextFunction } from "express";
import { IReqUser } from "../types/auth";
import response from "../utils/response";

export default (roles: string[]) => {
  return (req: IReqUser, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role || !roles.includes(role)) {
      return response.forbidden(res, "Akses ditolak");
    }

    next();
  };
};