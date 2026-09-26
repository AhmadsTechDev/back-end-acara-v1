import { Request, Response, NextFunction } from "express";
import { getuserData } from "../utils/jwt";
import { sendResponse } from "../utils/response";
import type { IReqUser, IUserToken } from "../types/auth";

export default (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization;
    if (!authorization) {
        return sendResponse(res, 401, "Akses ditolak. Token diperlukan");
    }

    const [prefix, token] = authorization.split(" ");
    if (!(prefix === "Bearer" && token)) {
        return sendResponse(res, 401, "Akses ditolak. Format token tidak valid");
    }

    let user: IUserToken;
    try {
      user = getuserData(token);
    } catch {
        return sendResponse(res, 401, "Akses ditolak. Token tidak valid atau kedaluwarsa");
    }
    (req as IReqUser).user = user;
    next();
}
