import type { Request } from "express";

export type RegisterBody = {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type LoginBody = {
  identifier: string;
  password: string;
};

export interface IUserToken {
  id: string;
  role: string;
}

export interface IReqUser extends Request {
  user?: IUserToken;
}
