import  Jwt  from "jsonwebtoken";
import { SECRET } from "./env";
import type { IUserToken } from "../types/auth";

export const generateToken = (user: IUserToken) : string => {
    const token = Jwt.sign(user, SECRET, {
        expiresIn: "1h",
    });
    return token;
};

export const generateRefreshToken = (user: IUserToken, sessionId: string, tokenId: string): string =>
    Jwt.sign({ ...user, sessionId, tokenId, tokenType: "refresh" }, `${SECRET}:refresh`, {
        expiresIn: "7d",
    });

export const getRefreshUserData = (token: string): IUserToken & { sessionId: string; tokenId: string } => {
    const payload = Jwt.verify(token, `${SECRET}:refresh`) as IUserToken & {
        tokenType?: string;
        sessionId?: string;
        tokenId?: string;
    };
    if (payload.tokenType !== "refresh" || !payload.id || !payload.sessionId || !payload.tokenId) {
        throw new Error("Refresh token tidak valid");
    }
    return { id: payload.id, role: payload.role, sessionId: payload.sessionId, tokenId: payload.tokenId };
};

export const getuserData = (token: string ) => {
    const user = Jwt.verify(token, SECRET) as IUserToken;
    return user;
};
