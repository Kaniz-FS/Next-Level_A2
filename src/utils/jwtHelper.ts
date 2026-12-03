import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";

const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwt_secret as string);
};

export const jwtHelper = { verifyToken };
